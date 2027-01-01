import { detectBrand, detectProduct } from '../brands.js';
import { fetchText } from './http.js';

// Verejný prehľad akciových výrobkov (aktuálny a budúci týždeň).
const SITES = {
  sk: { overview: 'https://predajne.kaufland.sk/aktualna-ponuka/prehlad.html', leaflet: 'https://predajne.kaufland.sk/aktualna-ponuka/letak.html' },
  cz: { overview: 'https://prodejny.kaufland.cz/nabidka/prehled.html', leaflet: 'https://prodejny.kaufland.cz/letak.html' },
};

export async function fetchKaufland(market = 'sk') {
  const offers = new Map();
  for (const week of ['current', 'next']) {
    const { text } = await fetchText(`${SITES[market].overview}?kloffer-week=${week}`);
    for (const offer of extractOffers(text)) offers.set(offer.offerId, offer);
    await new Promise((r) => setTimeout(r, 3000)); // nezaťažujeme server
  }
  if (!offers.size) throw new Error('Kaufland: na stránke sa nenašli žiadne ponuky – zmenila sa štruktúra stránky?');
  return [...offers.values()].map((offer) => toDeal(offer, market)).filter(Boolean);
}

/** Každá ponuka je v stránke ako JSON objekt začínajúci {"offerId": … – vyberieme ich počítaním zátvoriek. */
export function extractOffers(html) {
  const offers = [];
  let from = 0;
  for (;;) {
    const start = html.indexOf('{"offerId":', from);
    if (start === -1) break;
    let depth = 0;
    let inString = false;
    let end = -1;
    for (let i = start; i < html.length; i++) {
      const c = html[i];
      if (inString) {
        if (c === '\\') i++;
        else if (c === '"') inString = false;
      } else if (c === '"') inString = true;
      else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) {
        end = i + 1;
        break;
      }
    }
    if (end === -1) break;
    try {
      offers.push(JSON.parse(html.slice(start, end)));
    } catch {
      // poškodený objekt preskočíme
    }
    from = end;
  }
  return offers;
}

const toCents = (s) => (s ? Math.round(Number(String(s).replace(/\s/g, '').replace(',', '.')) * 100) || null : null);

export function toDeal(o, market = 'sk') {
  const czech = market === 'cz';
  // Značku hľadáme len v názve a podnázve, nie v popise (tam býva „vhodné k …“ a pod.).
  const text = `${o.title ?? ''} ${o.subtitle ?? ''} ${o.unit ?? ''}`;
  const brand = czech ? detectBrand(text) : detectProduct(text); // v Česku sledujeme len energeťáky
  // Nápoj má v názve „energetický nápoj“/„sirup“ alebo objem v litroch – tak vylúčime hračky „Monster Truck“ a pod.
  if (!brand || !/energ|nápoj|sirup|\d\s*(ml|l)\b/i.test(text)) return null;
  if (!o.dateFrom || !o.dateTo || typeof o.price !== 'number') return null;

  const notes = [];
  const priceNote = String(o.detailTitle ?? '').split('\n')[0];
  if (/kaufland (card|xtra)/i.test(priceNote)) notes.push(priceNote);
  if (o.loyaltyDiscount > 0 && o.loyaltyFormattedPrice) notes.push(`s Kaufland Card ${o.loyaltyFormattedPrice} ${czech ? 'Kč' : '€'}`);
  if (/záloh/i.test(o.detailDescription ?? '')) notes.push('+ záloha za obal');

  return {
    externalId: `${czech ? 'cz-' : ''}kaufland:${o.offerId}`,
    ...(czech && { market }),
    store: 'kaufland',
    brand,
    product: [`${o.title} ${o.subtitle ?? ''}`.trim(), o.unit].filter(Boolean).join(', ').replace(/\s*\n\s*/g, ', ').slice(0, 120),
    priceCents: Math.round(o.price * 100),
    regularPriceCents: toCents(o.formattedOldPrice),
    validFrom: o.dateFrom,
    validTo: o.dateTo,
    note: notes.join(', '),
    sourceUrl: SITES[market].leaflet,
    imageUrl: o.listImage || o.detailImages?.[0] || null,
  };
}
