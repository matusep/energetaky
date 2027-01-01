import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { detectBrand } from '../brands.js';
import { today } from '../format.js';
import { fetchText, fetchPolite } from './http.js';

// České letáky BILLA a Albert. Oba obchody ich zverejňujú cez Publitas ako PDF s textovou vrstvou.
// Pri každom produkte je objem aj jednotková cena („0,5 l“, „1 l = 65,80 Kč“), cenu preto berieme, len ak s nimi sedí.

export const BILLA_CZ_PAGE = 'https://www.billa.cz/letaky-billa';
export const ALBERT_PAGE = 'https://www.albert.cz/aktualni-letaky';

const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const num = (s) => Number(String(s).replace(',', '.').replace('-', '0'));
const toCents = (s) => Math.round(num(s) * 100);

/** Veľký aj malý leták BILLA; platnosť je v názve PDF („BILLA.cz - Velký leták 2. 1. - 5. 1. 2027.pdf“). */
export async function fetchBillaCz({ done = [] } = {}) {
  const { text } = await fetchText(BILLA_CZ_PAGE);
  const html = text.replace(/\\u002F/g, '/').replace(/\\u0026|&amp;/g, '&');
  const leaflets = new Map();
  for (const [link, pdf] of html.matchAll(/(https:\/\/view\.publitas\.com\/\d+\/\d+\/pdfs\/[0-9a-f-]+\.pdf)\?[^"'\s<>\\]*/g).map((m) => [m[0], m[1]])) {
    const validity = validityFromName(link);
    if (validity) leaflets.set(pdf, { pdf, ...validity, sourceUrl: BILLA_CZ_PAGE });
  }
  if (!leaflets.size) throw new Error('BILLA CZ: na stránke sa nenašli letáky – zmenila sa jej štruktúra?');
  return readLeaflets('billa', [...leaflets.values()], done);
}

/** Názov súboru je v adrese zakódovaný viackrát („%2520“), preto ho dekódujeme, kým sa mení. */
export function validityFromName(link) {
  let name = link;
  for (let i = 0; i < 4; i++) {
    try {
      name = decodeURIComponent(name);
    } catch {
      break;
    }
  }
  const m = name.match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})?\s*[-–]\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/);
  if (!m) return null;
  const [, d1, m1, y1, d2, m2, y2] = m.map((v) => (v === undefined ? v : Number(v)));
  return { validFrom: iso(y1 ?? (m1 > m2 ? y2 - 1 : y2), m1, d1), validTo: iso(y2, m2, d2) };
}

/** Akciové letáky Albertu pre supermarkety („53sm_akcni_letak“) a hypermarkety („53hm_…“), tematické katalógy vynechávame. */
export async function fetchAlbert({ done = [] } = {}) {
  const { text } = await fetchText(ALBERT_PAGE);
  const leaflets = [];
  for (const { slug, scope, ...validity } of albertLeaflets(text)) {
    if (validity.validTo < today()) continue;
    await new Promise((r) => setTimeout(r, 2000)); // nezaťažujeme server
    const sourceUrl = `https://letaky.albert.cz/${slug}/`;
    const { text: json } = await fetchText(`${sourceUrl}data.json`);
    const pdf = JSON.parse(json).config?.downloadPdfUrl?.split('?')[0];
    if (pdf) leaflets.push({ pdf, scope, ...validity, sourceUrl });
  }
  if (!leaflets.length) throw new Error('Albert: na stránke sa nenašli letáky – zmenila sa jej štruktúra?');
  return readLeaflets('albert', leaflets, done);
}

/** Obálka letáku a hneď za ňou jeho platnosť „27.12.2026 – 03.01.2027“. */
export function albertLeaflets(html) {
  const found = new Map();
  const re = /letaky\.albert\.cz\/(\d{2}(sm|hm)_akcni_letak)\/((?:(?!letaky\.albert\.cz)[\s\S])*?)(\d{2})\.(\d{2})\.(\d{4})\s*[–-]\s*(\d{2})\.(\d{2})\.(\d{4})/g;
  for (const [, slug, scope, , d1, m1, y1, d2, m2, y2] of html.matchAll(re)) {
    found.set(slug, { slug, scope, validFrom: iso(y1, m1, d1), validTo: iso(y2, m2, d2) });
  }
  return [...found.values()];
}

/**
 * Prečíta letáky a zlúči rovnaké akcie z viacerých z nich. Ak sa zoznam PDF od minulej kontroly nezmenil, nič nesťahuje.
 * Keď pribudne nový, prečítajú sa všetky, aby sme vedeli, čo platí len v hypermarketoch.
 */
async function readLeaflets(store, leaflets, done) {
  const read = leaflets.map((l) => l.pdf).sort();
  if (read.length === done.length && read.every((pdf) => done.includes(pdf))) return { read, deals: null };

  const deals = new Map();
  for (const leaflet of leaflets) {
    const { buffer } = await fetchPolite(leaflet.pdf, { maxBytes: 250 * 1024 * 1024, timeoutMs: 300_000 });
    for (const deal of await parseCzLeaflet(new Uint8Array(buffer), { store, ...leaflet })) {
      const known = deals.get(deal.externalId);
      if (known) known.scopes.add(leaflet.scope);
      else deals.set(deal.externalId, { ...deal, scopes: new Set([leaflet.scope]) });
    }
  }
  return { read, deals: [...deals.values()].map((deal) => withScope(deal, leaflets)) };
}

const SCOPES = { sm: 'jen v supermarketech Albert', hm: 'jen v hypermarketech Albert' };

/** Ak na rovnaké dni vyšiel leták pre oba typy predajní a akcia je len v jednom, treba to povedať. */
function withScope({ scopes, ...deal }, leaflets) {
  const published = new Set(leaflets.filter((l) => l.validFrom === deal.validFrom && l.validTo === deal.validTo).map((l) => l.scope));
  const [only] = scopes;
  if (scopes.size === 1 && published.size > 1 && SCOPES[only]) deal.note = [deal.note, SCOPES[only]].filter(Boolean).join(', ');
  return deal;
}

// BILLA má text pod názvom zarovnaný na stred, Albert doľava.
const COLUMN = { billa: { left: 45, right: 60 }, albert: { left: 5, right: 65 } };
const MEMBER = { billa: [/klub/i, 's BILLA Klubem'], albert: [/aplikac/i, 's aplikací Můj Albert'] };

export async function parseCzLeaflet(data, leaflet) {
  const task = getDocument({ data, isEvalSupported: false, disableFontFace: true, verbosity: 0 });
  const doc = await task.promise;
  const deals = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const items = (await page.getTextContent()).items
      .filter((i) => i.str?.trim())
      .map((i) => ({ str: i.str.trim(), x: i.transform[4], y: i.transform[5], size: Math.abs(i.transform[3]) }));
    for (const anchor of items) {
      const brand = detectBrand(anchor.str);
      const deal = brand && readTile(items, anchor, brand, leaflet);
      if (deal) deals.push(deal);
    }
    page.cleanup();
  }
  await task.destroy();
  return deals;
}

/** Cena z dlaždice, v ktorej je `anchor` názov produktu; null, ak ju nevieme overiť. */
export function readTile(items, anchor, brand, { store, validFrom, validTo, sourceUrl }) {
  const { left, right } = COLUMN[store];
  const text = items
    .filter((o) => o.y <= anchor.y + 1 && o.y > anchor.y - 60 && o.x >= anchor.x - left && o.x <= anchor.x + right && o.size <= anchor.size + 0.5)
    // Kúsky jedného riadku nemajú y na stotinu rovnaké.
    .sort((a, b) => (Math.abs(a.y - b.y) < 2 ? a.x - b.x : b.y - a.y))
    .map((o) => o.str)
    .join(' ')
    .replace(/\s+/g, ' ');

  // „1 l = 65,80 Kč“, „100 ml = 9,49 Kč“; s kartou alebo aplikáciou sú tam dve: „= 18,45 Kč bez Aplikace / 16,95 Kč Aplikace“.
  const units = [...text.matchAll(/\b(100|1)\s*(ml|l)\s*=\s*(\d+(?:,\d+)?)\s*Kč(?:[^=•]{0,20}\/\s*(\d+(?:,\d+)?)\s*Kč)?/g)];
  const size = text.replace(/\b(?:100|1)\s*(?:ml|l)\s*=/g, '').match(/(?:(\d+)\s*[x×]\s*)?(\d+(?:,\d+)?)\s*(ml|l)\b/);
  if (!units.length || !size) return null;
  const litres = (Number(size[1] ?? 1) * num(size[2])) / (size[3] === 'ml' ? 1000 : 1);
  const expected = units
    .flatMap(([, n, unit, ...prices]) => prices.filter(Boolean).map((price) => (num(price) * 100 * litres) / (Number(n) / (unit === 'ml' ? 1000 : 1))))
    .sort((a, b) => a - b);

  const near = items.filter((o) => Math.abs(o.x - anchor.x) < 170 && o.y > anchor.y - 130 && o.y < anchor.y + 90);
  const prices = bigPrices(near);
  const match = expected
    .flatMap((want, i) => prices.filter((price) => Math.abs(price.cents - want) <= Math.max(10, want * 0.015)).map((price) => ({ ...price, cheapest: i === 0 })))
    .sort((a, b) => a.cents - b.cents || Math.hypot(a.x - anchor.x, a.y - anchor.y) - Math.hypot(b.x - anchor.x, b.y - anchor.y))[0];
  if (!match) return null;

  const notes = [];
  const around = near.filter((o) => o.x > match.x - 25 && o.x < match.x + 70 && o.y > match.y - 25 && o.y < match.y + 5).map((o) => o.str).join(' ');
  const multi = around.match(/od (\d+) ks/i);
  if (multi) notes.push(`cena při koupi od ${multi[1]} ks`);
  const [memberRe, memberNote] = MEMBER[store];
  if (match.cheapest && expected.length > 1 && memberRe.test(text)) notes.push(memberNote);
  if (/záloh/i.test(text)) notes.push('+ záloha za obal');

  const title = anchor.str.replace(/[,•]+$/, '').slice(0, 60);
  const volume = `${size[1] ? `${size[1]}× ` : ''}${size[2]} ${size[3]}`;
  return {
    // Id nezávisí od konkrétneho PDF: rovnaká akcia z veľkého aj malého letáku je jedna.
    externalId: `cz-${store}:${validFrom}:${brand}:${Math.round(litres * 1000)}:${match.cents}`,
    market: 'cz',
    store,
    brand,
    product: [title, 'energetický nápoj', /druh/i.test(text) ? 'více druhů' : '', volume].filter(Boolean).join(', '),
    priceCents: match.cents,
    regularPriceCents: regularPrice(near, match, text),
    validFrom,
    validTo,
    note: notes.join(', '),
    sourceUrl,
  };
}

/** Veľké ceny v okolí: BILLA „14,90“ v jednom kuse, Albert „32“ + menšie „90“ vpravo hore, celé koruny „109,-“. */
function bigPrices(items) {
  const prices = [];
  for (const o of items) {
    if (o.size < 24) continue;
    if (/^\d{1,3},(\d{2}|-)$/.test(o.str)) prices.push({ cents: toCents(o.str), x: o.x, y: o.y, size: o.size });
    if (!/^\d{1,3}$/.test(o.str)) continue;
    for (const h of items) {
      const dx = h.x - o.x;
      const dy = h.y - o.y;
      if (/^\d{2}$/.test(h.str) && h.size < o.size * 0.8 && dx > 3 && dx < o.size * 2 && dy > 0 && dy < o.size * 0.6) {
        prices.push({ cents: Number(o.str) * 100 + Number(h.str), x: o.x, y: o.y, size: o.size });
      }
    }
  }
  return prices;
}

/** Pôvodná cena tesne pri akciovej: „44,90“, „164,-“, „24,90/“, „26,90/ -14%“, alebo v texte „při koupi 1 ks 89,90“. */
function regularPrice(items, price, text) {
  const inText = text.match(/při koupi 1 ks (\d+,\d{2})/i);
  const found = inText
    ? toCents(inText[1])
    : items
        .filter((o) => o.size < price.size * 0.7 && /^\d{1,3},(\d{2}|-)(\/(\s*-\d+\s*%)?)?$/.test(o.str))
        .map((o) => ({ cents: toCents(o.str.match(/^\d+,(?:\d{2}|-)/)[0]), dist: Math.hypot(o.x - price.x, o.y - price.y) }))
        .filter((o) => o.dist <= Math.max(40, price.size * 1.2))
        .sort((a, b) => a.dist - b.dist)[0]?.cents;
  return found > price.cents && found < price.cents * 3 ? found : null;
}
