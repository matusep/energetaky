import { config, STORES } from './config.js';
import { BRANDS, SYRUP, SYRUP_BRANDS, listId, productKey, productName } from './brands.js';
import { MARKETS, marketOf } from './markets.js';
import { TEXTS } from './texts.js';
import { escapeHtml as e, formatPrice, formatDate, formatDateTime, shortDate, discountPercent, storeLocative, today } from './format.js';

const CONTACT = () =>
  config.contactEmail ? `<a href="mailto:${e(config.contactEmail)}">${e(config.contactEmail)}</a>` : '<em>[doplň kontaktný e-mail]</em>';
const formOrigin = () => {
  try {
    return new URL(config.brevo.formUrl).origin;
  } catch {
    return '';
  }
};

// Výrezy plechoviek na stene v úvode sú z fotiek Wikimedia Commons (CC BY-SA 4.0) – licencia vyžaduje uviesť autora.
const PHOTO_CREDITS = [
  { title: 'Red Bull energy drinks', page: 'https://commons.wikimedia.org/wiki/File:Red_Bull_energy_drinks.jpg' },
  { title: 'Monster Energy drinks 04', page: 'https://commons.wikimedia.org/wiki/File:Monster_Energy_drinks_04.jpg' },
  { title: 'HELL energy drinks', page: 'https://commons.wikimedia.org/wiki/File:HELL_energy_drinks.jpg' },
];
const WALL = { redbull: 16, monster: 14, hell: 15 }; // počet výrezov v public/img/brands/wall/
const WALL_FIELDS = ['alu', 'acid', 'orange'];

const NAV = [
  ['/#akcie', 'Akcie'],
  ['/#odber', 'Odber'],
  ['/#otazky', 'Otázky'],
];

/** Čas poslednej kontroly. Bez skriptu dátum a čas, skript z neho urobí „dnes o 14:31“ podľa času návštevníka. */
const checkedAt = (iso, market) => `<time datetime="${e(iso)}" data-relative>${e(formatDateTime(iso, market))}</time>`;

const ARROW = '<svg class="arrow" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const brandNames = (items) => Object.values(items).map((b) => b.name);
/** „Monster, Red Bull, Hell alebo Semtex“ */
const wordJoin = (names, word) => `${names.slice(0, -1).join(', ')} ${word} ${names.at(-1)}`;
const energyNames = (market) => wordJoin(brandNames(BRANDS), TEXTS[market].or);

/** Dá sa na danom trhu prihlásiť odber aspoň jednej značky? */
const hasSignup = (items, market = 'sk') => Boolean(config.brevo.formUrl) && Object.keys(items).some((key) => Number(config.brevo.lists[listId(key, market)]) > 0);

/** Vlajky na prepnutie medzi slovenskými a českými obchodmi. Parameter `trh` si zapamätá public/app.js. */
function marketSwitch(current) {
  const link = ([key, m]) => `<a href="${m.path}?trh=${key}" lang="${m.lang}"${key === current ? ' aria-current="page"' : ''}><img src="/img/flags/${key}.svg" alt="" width="30" height="20">${e(m.name)}</a>`;
  return `<nav class="markets" aria-label="${e(TEXTS[current].switcher)}">${Object.entries(MARKETS).map(link).join('')}</nav>`;
}

export function layout({ title, body, noindex = false, home = false, samo = false, market = 'sk', lastCheck = null, share, path = '/' }) {
  const t = TEXTS[market];
  const description = t.description(energyNames(market));
  const fullTitle = title ? `${title} · ${config.siteName}` : `${config.siteName} – ${t.tagline}`;
  // GitHub Pages nedovoľuje nastaviť hlavičky, preto je bezpečnostná politika v <meta>. Skript je len vlastný (animácie), žiadne cudzie.
  const csp = `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; form-action 'self' ${formOrigin()}; base-uri 'none'`;
  return `<!doctype html>
<html lang="${MARKETS[market].lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="${e(csp.trim())}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${e(fullTitle)}</title>
  <meta name="description" content="${e(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : ''}${home ? Object.values(MARKETS).map((m) => `<link rel="alternate" hreflang="${m.lang}" href="${e(config.baseUrl)}${m.path}">`).join('') : ''}
  <!-- Náhľad pri zdieľaní (Messenger, WhatsApp, Facebook, X). -->
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${MARKETS[market].ogLocale}">
  <meta property="og:site_name" content="${e(config.siteName)}">
  <meta property="og:title" content="${e(samo ? 'Je tvoj sirup v akcii?' : home ? t.question : fullTitle)}">
  <meta property="og:description" content="${e(share ?? description)}">
  <meta property="og:url" content="${e(config.baseUrl)}${e(path)}">
  <meta property="og:image" content="${e(config.baseUrl)}/og.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Plechovky Red Bull, Monster a Hell a otázka Je tvoj energeťák v akcii?">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#0b0b0c">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/schibsted-grotesk-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
  <script src="/app.js"></script>
</head>
<body>
  ${home || samo ? '' : topbar()}
  <main>${body}</main>
  ${footer(lastCheck, { samo, market })}
</body>
</html>`;
}

function topbar() {
  return `<header class="bar">
    <a class="wordmark" href="/">${e(config.siteName)}</a>
    <nav class="bar__nav" aria-label="Hlavná navigácia">${NAV.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}</nav>
    <a class="btn btn--small" href="/#odber">Chcem upozornenie</a>
  </header>`;
}

function footer(lastCheck, { samo, market }) {
  const t = TEXTS[market];
  const f = t.footer;
  const home = MARKETS[market].path;
  const base = samo ? '/samo/' : home;
  const canSignup = samo || hasSignup(BRANDS, market);
  const license = '<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.sk">CC BY-SA 4.0</a>';
  const credits = PHOTO_CREDITS.map((p) => `<a href="${p.page}">„${e(p.title)}“</a>`).join(', ');
  return `<footer class="footer">
    <div class="footer__top">
      <a class="footer__name" href="${home}">${e(config.siteName)}</a>
      <div class="footer__actions">
        ${canSignup ? `<a class="btn" href="${base}#odber">${e(t.cta)} ${ARROW}</a>` : ''}
      </div>
    </div>
    <div class="footer__stores">
      <span>${e(f.stores)}</span>
      ${MARKETS[market].stores.map((key) => `<img src="/img/stores/${key}.${key === 'coop' ? 'png' : 'svg'}" alt="${e(STORES[key])}" height="40" loading="lazy">`).join('')}
    </div>
    <div class="footer__grid">
      <nav class="footer__links" aria-label="${e(f.nav)}">
        <a href="${base}#akcie">${e(f.deals)}</a>
        <a href="${base}#odber">${e(f.signup)}</a>
        <a href="/sukromie/">${e(f.privacy)}</a>
        <a href="/podmienky/">${e(f.terms)}</a>
        ${samo
          ? `<a class="footer__samo" href="/">Energeťáky v akcii ${ARROW}</a>`
          : market === 'sk' ? `<a class="footer__samo" href="/samo/">Zľavy pre Samka ${ARROW}</a>` : ''}
        ${config.contactEmail ? `<a href="mailto:${e(config.contactEmail)}">${e(config.contactEmail)}</a>` : ''}
      </nav>
      <div class="footer__legal">
        <p>${e(f.independent)}</p>
        <p>${e(f.prices)}</p>
        <p>${e(f.checked)}${lastCheck ? `, ${f.last} ${checkedAt(lastCheck, market)}` : ''}. ${e(f.cookies)}</p>
        <p class="footer__credits">${f.photos(credits, license)}</p>
      </div>
    </div>
  </footer>`;
}

// --- Akcie ---

/** Objem jednej plechovky v litroch z názvu produktu („0,25 l“, „500 ml“). */
function volume(product) {
  const m = /(\d+(?:[.,]\d+)?)\s*(ml|l)\b/i.exec(product);
  if (!m) return null;
  const n = Number(m[1].replace(',', '.'));
  return m[2].toLowerCase() === 'ml' ? n / 1000 : n;
}

/** Plechovky stoja v skutočnom pomere výšok: 0,25 l je nižšia než 0,5 l. */
function canSize(product) {
  const l = volume(product);
  if (!l) return 'can--m';
  if (l <= 0.25) return 'can--s';
  if (l <= 0.355) return 'can--m';
  if (l <= 0.5) return 'can--l';
  return 'can--xl';
}

const DAY = 86_400_000;

/** „Bille, Kauflande a COOP Jednote“ */
const listJoin = (items) => (items.length < 2 ? items.join('') : wordJoin(items, 'a'));

/** Text do pásu obchodu: „Končí zajtra · do 3. 11.“, „Začína 4. 11.“ */
function when(deal) {
  const t = TEXTS[marketOf(deal)];
  const now = Date.parse(today());
  if (deal.validFrom > today()) {
    const days = Math.round((Date.parse(deal.validFrom) - now) / DAY);
    return days === 1 ? t.startsTomorrow : t.starts(shortDate(deal.validFrom));
  }
  const days = Math.round((Date.parse(deal.validTo) - now) / DAY);
  const until = t.until(shortDate(deal.validTo));
  if (days <= 0) return t.today;
  return `${days === 1 ? t.tomorrow : t.days(days)} · ${until}`;
}

/** Ilustračný obrázok: plechovka značky, pri sirupe fľaša značky (kľúč: „hell“, „semtex“, „caprio“ …; iný sirup = nakreslená fľaša). */
function can(key, size, t) {
  const [file, alt] = key === SYRUP
    ? ['sirup.svg', 'Ilustračný obrázok: fľaša sirupu']
    : [`${key}.webp`, `${SYRUP_BRANDS[key] ? t.bottle : t.can} ${(SYRUP_BRANDS[key] ?? BRANDS[key])?.name ?? ''}`];
  return `<img class="can ${size}" src="/img/cans/${e(file)}" alt="${e(alt)}" width="350" height="900" loading="lazy" decoding="async">`;
}

// Samkova obľúbená značka sirupu dostane na kartu zlatú hviezdičku.
const isFavourite = (deal) => /zlat[áa]\s+studň?a/i.test(deal.product);
const STAR = '<span class="deal__star" title="Zlatá studňa"><svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7-6.3-3.4-6.3 3.4 1.3-7L1.8 9.2l7.1-.9z" fill="#ffc83d" stroke="#b07800" stroke-width=".8" stroke-linejoin="round"/><path d="M12 4.6l2.2 4.6 4.9.6" fill="none" stroke="#fff2b8" stroke-width="1.2" stroke-linecap="round"/></svg><span class="sr-only">Zlatá studňa</span></span>';

function dealCard(deal, i) {
  const market = marketOf(deal);
  const t = TEXTS[market];
  const pct = discountPercent(deal);
  const size = canSize(deal.product);
  const picture = deal.image
    ? `<img class="can can--photo ${size}" src="/img/deals/${e(deal.image)}" alt="${e(deal.product)}" loading="lazy" decoding="async">`
    : can(productKey(deal), size, t);
  return `
    <article class="deal deal--${e(deal.store)} reveal" data-delay="${i}">
      <header class="deal__where">
        <span class="deal__shop">${e(STORES[deal.store])}</span>
        <span class="deal__when" data-from="${e(deal.validFrom)}" data-to="${e(deal.validTo)}">${e(when(deal))}</span>
      </header>
      <div class="deal__stage" data-tilt>
        ${pct ? `<span class="deal__badge">−${pct} %</span>` : ''}
        ${isFavourite(deal) ? STAR : ''}
        ${picture}
        <span class="deal__floor" aria-hidden="true"></span>
        ${deal.image ? '' : `<span class="deal__illus">${e(t.illustration)}</span>`}
      </div>
      <div class="deal__body">
        <h3 class="deal__name">${e(deal.product)}</h3>
        <p class="deal__price">
          <strong data-count-from="${deal.regularPriceCents ?? ''}" data-count-to="${deal.priceCents}">${e(formatPrice(deal.priceCents, market))}</strong>
          ${deal.regularPriceCents ? `<s>${e(formatPrice(deal.regularPriceCents, market))}</s>` : ''}
        </p>
        ${deal.note ? `<p class="deal__note">${e(deal.note[0].toUpperCase() + deal.note.slice(1))}</p>` : ''}
        ${deal.sourceUrl ? `<a class="deal__link" href="${e(deal.sourceUrl)}" target="_blank" rel="noopener noreferrer nofollow">${e(t.verify)} ${ARROW}</a>` : ''}
      </div>
    </article>`;
}

/** Keď nič nie je v akcii, ukážeme, čo sledujeme: tri značky energeťákov alebo sirupy. */
function brandCard([key, name], i, t) {
  return `
    <article class="deal deal--idle reveal" data-delay="${i}">
      <div class="deal__stage" data-tilt>
        ${can(key, SYRUP_BRANDS[key] ? 'can--xl' : 'can--m', t)}
        <span class="deal__floor" aria-hidden="true"></span>
      </div>
      <div class="deal__body">
        <h3 class="deal__name">${e(name)}</h3>
        <p class="deal__status"><span class="dot"></span>${e(t.idle)}</p>
      </div>
    </article>`;
}

const names = (items) => Object.entries(items).map(([key, b]) => [key, b.name]);
const ENERGY_IDLE = names(BRANDS);
const SYRUP_IDLE = names(SYRUP_BRANDS);

function deals(list, idle = ENERGY_IDLE, { uniform = false, market = 'sk' } = {}) {
  // `uniform`: karty majú vždy rovnakú veľkosť, nech je akcií koľko chce (sirupy na /samo).
  const cls = uniform ? ' deals--grid' : list.length === 1 ? ' deals--one' : list.length === 2 ? ' deals--two' : '';
  return `<div class="deals${cls}">${list.length ? list.map(dealCard).join('') : idle.map((item, i) => brandCard(item, i, TEXTS[market])).join('')}</div>`;
}

function cheapestLive(list) {
  const now = today();
  return list.filter((d) => d.validFrom <= now).reduce((min, d) => (!min || d.priceCents < min.priceCents ? d : min), null);
}

/** Odpoveď na otázku z nadpisu: [„Áno.“, „Red Bull za 1,00 € v Bille, do 3. 11. 2026.“] */
function answerParts(list, nothing, market = 'sk') {
  const t = TEXTS[market];
  const cheapest = cheapestLive(list);
  if (cheapest) {
    return [t.yes, t.yesRest(productName(cheapest), formatPrice(cheapest.priceCents, market), storeLocative(cheapest.store, market), formatDate(cheapest.validTo))];
  }
  if (list.length) return [t.soon, t.soonRest(productName(list[0]), formatDate(list[0].validFrom), storeLocative(list[0].store, market))];
  return [t.no, nothing];
}

function answer(list, nothing, market) {
  const [lead, rest] = answerParts(list, nothing, market);
  const until = cheapestLive(list)?.validTo;
  return `<p class="panel__answer"${until ? ` data-valid-to="${e(until)}"` : ''}><strong>${e(lead)}</strong> ${e(rest)}</p>`;
}

/** Stena plechoviek v úvode: riadky výrezov ako tehly, medzi nimi ploché farebné dlaždice. */
function wall() {
  const cans = Object.entries(WALL).flatMap(([brand, n]) => Array.from({ length: n }, (_, i) => `${brand}-${String(i).padStart(2, '0')}`));
  const rows = [];
  for (let r = 0; r < 5; r++) {
    const tiles = [];
    for (let c = 0; c < 15; c++) {
      if ((c * 7 + r * 3) % 9 === 0) {
        tiles.push(`<span class="wall__tile field--${WALL_FIELDS[(r + c) % WALL_FIELDS.length]}"></span>`);
      } else {
        const name = cans[(r * 17 + c * 5) % cans.length];
        tiles.push(`<img class="wall__tile" src="/img/brands/wall/${name}.webp" alt="" width="240" height="240" decoding="async">`);
      }
    }
    // Riadok je zdvojený, aby sa mohol plynule posúvať dokola.
    rows.push(`<div class="wall__row"><div class="wall__track">${tiles.join('')}${tiles.join('')}</div></div>`);
  }
  return `<div class="wall" aria-hidden="true">${rows.join('')}</div>`;
}

/** Sľub „napíšeme ti“ dáme, len keď sa na dané značky dá prihlásiť odber. */
const nothingText = (items, market = 'sk') => (hasSignup(items, market) ? TEXTS[market].willWrite : TEXTS[market].checkBack);

/** Úvodná stránka trhu: „/“ slovenské obchody, „/cz/“ české obchody v češtine. */
export function homePage({ deals: list, lastCheck, market = 'sk' }) {
  const t = TEXTS[market];
  const canSignup = hasSignup(BRANDS, market);
  const nothing = nothingText(BRANDS, market);
  const stores = listJoin([...new Set(list.map((d) => storeLocative(d.store, market)))]);
  const faq = [...(canSignup ? t.faqEmail : []), ...t.faq];

  return layout({
    home: true,
    market,
    path: MARKETS[market].path,
    lastCheck,
    share: t.share(answerParts(list, nothing, market).join(' '), energyNames(market)),
    body: `
  <section class="hero">
    ${wall()}
    ${marketSwitch(market)}
    <div class="panel">
      <div class="panel__text">
        <h1>${e(t.question)}</h1>
        ${answer(list, nothing, market)}
      </div>
      ${canSignup ? `<a class="btn btn--paper" href="#odber">${e(t.cta)}</a>` : ''}
    </div>
  </section>

  <section class="section" id="akcie">
    <header class="section__head">
      <h2 data-split>${e(t.dealsHeading)}</h2>
      <p class="live reveal"><span class="dot"></span><span>${e(list.length ? t.dealsCount(list.length, stores) : t.dealsNone(wordJoin(brandNames(BRANDS), t.nor)))}${lastCheck ? ` · ${t.checked} ${checkedAt(lastCheck, market)}` : ''}</span></p>
    </header>
    ${deals(list, ENERGY_IDLE, { market })}
  </section>

  ${signup({ market })}

  <section class="section faq" id="otazky">
    <header class="faq__head">
      <h2 data-split>${e(t.faqHeading)}</h2>
      <p class="reveal">${t.faqIntro(CONTACT())}</p>
    </header>
    <div class="faq__list">
      ${faq.map(([question, answerHtml], i) => faqItem(question, answerHtml, i === 0)).join('\n      ')}
    </div>
  </section>`,
  });
}

const SAMO_NOTHING = nothingText(SYRUP_BRANDS);

/** /samo – zľavy na sirupy Zlatá studňa a Caprio pre Samka. Rovnaký úvod aj odber e-mailom ako na hlavnej stránke. */
export function samoPage({ deals: list, lastCheck }) {
  const stores = listJoin([...new Set(list.map((d) => storeLocative(d.store)))]);
  const count = list.length === 1 ? '1 sirup' : list.length < 5 ? `${list.length} sirupy` : `${list.length} sirupov`;

  return layout({
    title: 'Zľavy pre Samka',
    samo: true,
    lastCheck,
    path: '/samo/',
    share: `${answerParts(list, SAMO_NOTHING).join(' ')} Zlatá studňa a Caprio v akcii v Kauflande, Bille, Lidli a COOP Jednote. Upozorníme ťa e-mailom.`,
    body: `
  <section class="hero">
    ${wall()}
    <div class="panel">
      <div class="panel__text">
        <h1>Je tvoj sirup v akcii?</h1>
        ${answer(list, SAMO_NOTHING)}
      </div>
      <a class="btn btn--paper" href="#odber">Chcem upozornenie</a>
    </div>
  </section>

  <section class="section" id="akcie">
    <header class="section__head">
      <h2 data-split>Sirupy v akcii</h2>
      <p class="live reveal"><span class="dot"></span><span>${list.length ? `${count} v ${e(stores)}` : 'Zlatá studňa ani Caprio teraz nie sú v akcii'}${lastCheck ? ` · skontrolované ${checkedAt(lastCheck)}` : ''}</span></p>
    </header>
    ${deals(list, SYRUP_IDLE, { uniform: true })}
  </section>

  ${signup({ samo: true })}`,
  });
}

function faqItem(question, answerHtml, open = false) {
  return `<details class="qa reveal" name="otazky"${open ? ' open' : ''}><summary>${e(question)}<span class="qa__icon" aria-hidden="true"></span></summary><div class="qa__body"><p>${answerHtml}</p></div></details>`;
}

/** Jedna karta vo výbere odberu. Značka, ktorej zoznam v Brevo ešte nie je nastavený, je vidieť, ale nedá sa zaškrtnúť. */
function pickCard([key, brand], i, market) {
  const list = Number(config.brevo.lists[listId(key, market)]);
  const img = `<img src="/img/cans/${e(key)}.webp" alt="" width="350" height="900" loading="lazy" decoding="async">`;
  if (!list) {
    return `
        <div class="pick pick--soon reveal" data-delay="${i}">
          <span class="pick__card">${img}<span class="pick__name">${e(brand.name)}</span><span class="pick__soon">${e(TEXTS[market].signup.soon)}</span></span>
        </div>`;
  }
  return `
        <label class="pick reveal" data-delay="${i}">
          <input type="checkbox" name="lists[]" value="${list}" checked>
          <span class="pick__card">
            ${img}
            <span class="pick__name">${e(brand.name)}</span>
            <span class="pick__check" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          </span>
        </label>`;
}

/** Odber e-mailom: na hlavnej stránke energeťáky, na /samo sirupy Zlatá studňa a Caprio. Rovnaký formulár, iné značky. */
function signup({ samo = false, market = 'sk' } = {}) {
  const t = TEXTS[market].signup;
  const brands = samo ? SYRUP_BRANDS : BRANDS;
  const items = Object.entries(brands);
  const what = samo ? t.syrups : t.cans;
  const head = `<header class="signup__head">
      <h2 data-split>${e(t.heading)}</h2>
      <p class="reveal">${e(t.intro(what))}</p>
      <ol class="signup__steps reveal">
        ${t.steps(what).map((step) => `<li>${e(step)}</li>`).join('\n        ')}
      </ol>
    </header>`;
  const picks = `<fieldset class="picks picks--${items.length}">
        <legend class="sr-only">${e(t.brands)}</legend>${items.map((item, i) => pickCard(item, i, market)).join('')}
      </fieldset>`;
  if (!hasSignup(brands, market)) {
    // Značky ukážeme aj bez odberu, nech je vidieť, čo sa chystá.
    return `<section class="signup" id="odber">${head}<div class="signup__form">${picks}<p class="signup__soon reveal">${e(t.notYet)}</p></div></section>`;
  }
  // Formulár sa odosiela priamo do Brevo, ktoré pošle potvrdzovací e-mail (double opt-in).
  return `
  <section class="signup" id="odber">
    ${head}
    <form method="post" action="${e(config.brevo.formUrl)}" class="signup__form">
      ${picks}
      <div class="signup__fields reveal">
        <label class="email">
          <span class="sr-only">${e(t.email)}</span>
          <input type="email" name="EMAIL" required maxlength="254" autocomplete="email" placeholder="${e(t.placeholder)}">
          <button class="btn" type="submit">${e(t.submit)} ${ARROW}</button>
        </label>
        <label class="hp" aria-hidden="true">${e(t.honeypot)}<input type="text" name="email_address_check" value="" tabindex="-1" autocomplete="off"></label>
        <input type="hidden" name="locale" value="${MARKETS[market].lang}">
        <label class="check">
          <input type="checkbox" name="OPT_IN" value="1" required>
          <span>${t.consent}</span>
        </label>
        ${samo ? '' : `<label class="check">
          <input type="checkbox" required>
          <span>${e(t.adult)}</span>
        </label>`}
        <p class="signup__hint">${e(t.hint)}</p>
      </div>
    </form>
  </section>`;
}

/** Sem presmeruje Brevo po potvrdení odberu. Akcie, ktoré už boli oznámené, ukážeme hneď tu – e-mailom príde až ďalšia. */
export function subscribedPage({ deals: list }) {
  return layout({
    title: 'Odber je aktívny',
    noindex: true,
    body: `${message('Odber je aktívny', 'Ďakujeme! E-mail ti pošleme vždy, keď v letákoch nájdeme novú akciu na tvoje značky. Odhlásiť sa môžeš v každom e-maile.')}
    ${
      list.length
        ? `<section class="section section--flush"><header class="section__head"><h2 data-split>Čo je v akcii práve teraz</h2></header>${deals(list)}</section>`
        : ''
    }`,
  });
}

export function messagePage({ title, text }) {
  return layout({ title, noindex: true, body: message(title, text) });
}

/** Krátka správa vľavo, tri plechovky vpravo. */
function message(title, text) {
  return `<section class="section message">
      <div class="message__text">
        <h1 data-split>${e(title)}</h1>
        <p class="reveal">${e(text)}</p>
        <a class="btn reveal" href="/">Späť na úvod ${ARROW}</a>
      </div>
      <div class="message__cans" aria-hidden="true">
        ${['redbull', 'monster', 'hell'].map((b, i) => `<img class="reveal" data-delay="${i}" src="/img/cans/${b}.webp" alt="" width="350" height="900" decoding="async">`).join('')}
      </div>
    </section>`;
}

export function privacyPage() {
  const operator = config.operatorName ? e(config.operatorName) : '<em>[doplň meno prevádzkovateľa v site.config.json]</em>';
  return layout({
    title: 'Ochrana súkromia',
    body: `<section class="section prose">
  <h1>Zásady ochrany súkromia</h1>
  <p class="muted">Platné od 30. 10. 2026</p>

  <h2>1. Kto spracúva tvoje údaje</h2>
  <p>Prevádzkovateľom je ${operator}. Kontakt: ${CONTACT()}.</p>

  <h2>2. Aké údaje spracúvame</h2>
  <ul>
    <li>tvoju e-mailovú adresu,</li>
    <li>výber značiek, o ktorých chceš dostávať upozornenia,</li>
    <li>záznam o udelení súhlasu a potvrdení odberu (dátum, čas a technické údaje, ktoré na tento účel ukladá Brevo),</li>
    <li>štatistiky doručenia e-mailov (napr. či bol e-mail doručený alebo otvorený), ktoré automaticky vytvára Brevo.</li>
  </ul>
  <p>Samotná stránka nepoužíva cookies, analytické ani reklamné nástroje a nevytvárame žiadne profily.</p>
  <p>Či ti najprv ukážeme slovenské alebo české obchody, určí priamo tvoj prehliadač podľa nastaveného časového pásma a jazyka. Keď klikneš na vlajku, tvoj výber si prehliadač zapamätá (localStorage). Tieto údaje sa nikam neposielajú a zmažeš ich vymazaním údajov stránky v prehliadači.</p>

  <h2>3. Účel a právny základ</h2>
  <p>Údaje spracúvame výlučne na zasielanie e-mailových upozornení na akcie energetických nápojov a sirupov Zlatá studňa a Caprio v obchodoch Kaufland, BILLA, Lidl a COOP Jednota na Slovensku, prípadne v obchodoch Kaufland, BILLA, Lidl a Albert v Česku, ak si vyberieš české obchody. Právnym základom je tvoj súhlas podľa čl. 6 ods. 1 písm. a) nariadenia GDPR a § 13 ods. 1 písm. a) zákona č. 18/2018 Z. z. o ochrane osobných údajov. Zasielanie e-mailov na základe súhlasu je v súlade aj s § 116 zákona č. 452/2021 Z. z. o elektronických komunikáciách.</p>
  <p>Súhlas udeľuješ dvojstupňovo: zaškrtnutím políčka a potvrdením odkazu v e-maile (double opt-in). Služba je určená len osobám starším ako 18 rokov.</p>

  <h2>4. Kto ďalší má k údajom prístup</h2>
  <ul>
    <li><strong>Brevo</strong> (Sendinblue SAS, Francúzsko) – uchováva zoznam odberateľov a odosiela e-maily. Údaje spracúva v EÚ ako náš sprostredkovateľ.</li>
    <li><strong>GitHub Pages</strong> (GitHub, Inc., USA) – hosting stránky. Pri návšteve stránky môže z bezpečnostných dôvodov zaznamenať tvoju IP adresu. Prenos do USA je chránený rámcom EÚ – USA pre ochranu osobných údajov (Data Privacy Framework).</li>
  </ul>
  <p>Údaje nepredávame ani neposkytujeme nikomu ďalšiemu.</p>

  <h2>5. Ako dlho údaje uchovávame</h2>
  <ul>
    <li>Kým sa neodhlásiš. Odhlásiť sa môžeš kedykoľvek odkazom v každom e-maile.</li>
    <li>Po odhlásení zostane tvoja adresa len na zozname odhlásených, aby sme ti omylom už nič neposlali. Ak chceš úplné vymazanie, napíš nám.</li>
  </ul>

  <h2>6. Tvoje práva</h2>
  <p>Máš právo kedykoľvek odvolať súhlas, právo na prístup k údajom, ich opravu, vymazanie, obmedzenie spracúvania a prenosnosť. Odvolanie súhlasu nemá vplyv na zákonnosť spracúvania pred jeho odvolaním. Žiadosti posielaj na ${CONTACT()}; vybavíme ich bez zbytočného odkladu, najneskôr do jedného mesiaca.</p>
  <p>Ak sa domnievaš, že spracúvaním porušujeme predpisy, môžeš podať sťažnosť na <a href="https://dataprotection.gov.sk" target="_blank" rel="noopener noreferrer">Úrad na ochranu osobných údajov Slovenskej republiky</a>, Hraničná 12, 820 07 Bratislava.</p>

  <h2>7. Zabezpečenie</h2>
  <p>Stránka je dostupná len cez šifrované spojenie (HTTPS). Zoznam odberateľov nie je uložený na stránke ani v jej zdrojovom kóde – je len v zabezpečenom účte Brevo, ku ktorému má prístup iba prevádzkovateľ.</p>

  <h2>8. Zmeny</h2>
  <p>Pri podstatnej zmene týchto zásad ťa o nej vopred informujeme e-mailom.</p>
</section>`,
  });
}

export function termsPage() {
  return layout({
    title: 'Podmienky používania',
    body: `<section class="section prose">
  <h1>Podmienky používania</h1>
  <p class="muted">Platné od 2. 11. 2026</p>

  <h2>1. O službe</h2>
  <p>${e(config.siteName)} je bezplatný, nekomerčný a nezávislý projekt, ktorý informuje o akciách na energetické nápoje Monster, Red Bull, Hell a Semtex a na sirupy Zlatá studňa a Caprio v obchodoch Kaufland, BILLA, Lidl a COOP Jednota na Slovensku. Pri energetických nápojoch informuje aj o akciách v obchodoch Kaufland, BILLA, Lidl a Albert v Česku.</p>

  <h2>2. Nie sme oficiálna stránka</h2>
  <p>Služba nie je prepojená so spoločnosťami Monster Energy Company, Red Bull GmbH, HELL ENERGY Magyarország Kft., výrobcami značiek Semtex, Zlatá studňa a Caprio, Kaufland Slovenská republika v.o.s., BILLA s.r.o., Lidl Slovenská republika, v.o.s., COOP Jednota Slovensko, spotrebné družstvo, ani s českými spoločnosťami obchodov Kaufland, BILLA, Lidl a Albert, nie je nimi sponzorovaná, podporovaná ani schválená. Uvedené názvy sú ochranné známky ich vlastníkov. Používame ich výlučne na pomenovanie produktov a obchodov, o ktorých informujeme, a ich logá ani grafiku nepoužívame na označenie tejto služby.</p>
  <p>Pri akcii zobrazujeme fotografiu produktu, aby bolo jasné, o ktorý výrobok ide: pri Kauflande a Lidli fotografiu z ich verejnej ponuky, inak ilustračný obrázok (fotografiu bežnej plechovky alebo fľaše danej značky z verejnej ponuky obchodu alebo výrobcu), označený ako ilustračný. Fotografie plechoviek v úvode stránky sú z Wikimedia Commons pod licenciou CC BY-SA 4.0 s uvedením autora v pätičke. Z letákov inak uvádzame len stručné faktické údaje (názov produktu, cenu, platnosť) s odkazom na zdroj.</p>

  <h2>3. Ako zisťujeme akcie a ich presnosť</h2>
  <p>Údaje zisťuje program automaticky z verejne dostupných stránok a letákov obchodov, dvakrát denne, v súlade so súbormi robots.txt a bez obchádzania akýchkoľvek technických opatrení. Automatické čítanie letákov sa môže pomýliť, akcia sa môže líšiť podľa predajne alebo môže byť tovar vypredaný. Záväzné sú vždy informácie obchodu (leták, cenovka, pokladnica). Za rozhodnutia urobené na základe údajov zo služby nezodpovedáme v rozsahu, v akom to právne predpisy dovoľujú.</p>

  <h2>4. Používanie služby</h2>
  <p>Na odber môžeš prihlásiť len vlastnú e-mailovú adresu. Služba je určená len osobám starším ako 18 rokov. Je zakázané službu zneužívať, preťažovať ani sa pokúšať o neoprávnený prístup.</p>

  <h2>5. Zdravie</h2>
  <p>Energetické nápoje majú vysoký obsah kofeínu a nie sú vhodné pre deti, mládež do 18 rokov, tehotné a dojčiace ženy. Konzumuj ich zodpovedne.</p>

  <h2>6. Zmena a ukončenie</h2>
  <p>Službu môžeme kedykoľvek zmeniť alebo ukončiť. Pri ukončení vymažeme všetky uložené e-mailové adresy.</p>

  <h2>7. Kontakt</h2>
  <p>Otázky, pripomienky alebo žiadosť o opravu či odstránenie údajov posielaj na ${CONTACT()}. Ak ako vlastník práv alebo prevádzkovateľ zdrojovej stránky nesúhlasíš s niektorým obsahom, fotografiou alebo so spôsobom získavania údajov, napíš nám a bezodkladne to upravíme alebo zastavíme.</p>
</section>`,
  });
}
