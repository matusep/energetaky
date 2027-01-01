// Texty úvodnej stránky, kariet akcií a e-mailov pre každý trh. Podstránky (súkromie, podmienky, /samo) sú len po slovensky.

/** 1 / 2 – 4 / 5 a viac */
const plural = (n, one, few, many) => (n === 1 ? one : n < 5 ? few : many);

const sk = {
  or: 'alebo',
  nor: 'ani',
  and: 'a',
  description: (names) => `Automaticky sledujeme letáky Kauflandu, Billy, Lidla a COOP Jednoty a pošleme ti e-mail, keď sú ${names} v akcii.`,
  question: 'Je tvoj energeťák v akcii?',
  tagline: 'je tvoj energeťák v akcii?',
  share: (answer, names) => `${answer} Upozorníme ťa e-mailom, keď je ${names} v akcii v Kauflande, Bille, Lidli alebo COOP Jednote.`,
  switcher: 'Krajina obchodov',
  cta: 'Chcem upozornenie',

  // Karty akcií
  today: 'Dnes posledný deň',
  tomorrow: 'Končí zajtra',
  startsTomorrow: 'Začína zajtra',
  starts: (date) => `Začína ${date}`,
  until: (date) => `do ${date}`,
  days: (n) => `Ešte ${n} ${plural(n, 'deň', 'dni', 'dní')}`,
  can: 'Plechovka',
  bottle: 'Fľaša',
  illustration: 'Ilustračný obrázok',
  verify: 'Overiť v letáku',
  idle: 'Sledujeme, teraz nie je v akcii',

  // Odpoveď v úvode
  yes: 'Áno.',
  yesRest: (name, price, store, date) => `${name} za ${price} v ${store}, do ${date}.`,
  soon: 'Čoskoro.',
  soonRest: (name, date, store) => `${name} od ${date} v ${store}.`,
  no: 'Teraz nie.',
  willWrite: 'Napíšeme ti, keď bude.',
  checkBack: 'Letáky kontrolujeme dvakrát denne, pozri sa sem znova.',

  dealsHeading: 'V akcii práve teraz',
  dealsCount: (n, stores) => `${n} ${plural(n, 'akcia', 'akcie', 'akcií')} v ${stores}`,
  dealsNone: (names) => `${names} teraz nie sú v akcii`,
  checked: 'skontrolované',

  faqHeading: 'Časté otázky',
  faqIntro: (contact) => `Nenašiel si odpoveď? Napíš na ${contact}.`,
  faqEmail: [
    ['Koľko e-mailov mi príde?', 'Iba keď nájdeme novú akciu na značky, ktoré si si vybral(a). Zvyčajne nanajvýš pár správ mesačne.'],
    ['Čo robíte s mojím e-mailom?', 'Používame ho len na tieto upozornenia. Nikomu ho nepredávame. Podrobnosti sú v <a href="/sukromie/">zásadách ochrany súkromia</a>.'],
    ['Ako sa odhlásim?', 'V každom e-maile je odkaz „Odhlásiť sa“. Jedným klikom sa odhlásiš a už ti nič nepošleme.'],
  ],
  faq: [
    ['Odkiaľ beriete ceny?', 'Dvakrát denne automaticky prečítame verejne dostupné letáky a ponuky na stránkach Kauflandu, Billy, Lidla a COOP Jednoty. Program sa môže pomýliť, preto pri každej akcii nájdeš odkaz na overenie v letáku. Záväzná je vždy cena na predajni.'],
    ['Ste oficiálna stránka niektorej značky alebo obchodu?', 'Nie. Sme nezávislý fanúšikovský projekt a so žiadnou z týchto spoločností nie sme prepojení.'],
  ],

  signup: {
    heading: 'Chcem vedieť o akcii ako prvý',
    intro: (what) => `Vyber si ${what}. E-mail príde len vtedy, keď je niektorý z nich v letáku v zľave.`,
    cans: 'plechovky',
    syrups: 'sirupy',
    steps: (what) => [`Vyberieš ${what} a zadáš e-mail`, 'Potvrdíš odkaz v e-maile', 'Príde správa, keď je akcia'],
    brands: 'Značky',
    soon: 'Čoskoro',
    notYet: 'Odber e-mailom spúšťame už čoskoro.',
    email: 'Tvoj e-mail',
    placeholder: 'tvoj@email.sk',
    submit: 'Prihlásiť odber',
    honeypot: 'Nevypĺňaj',
    consent: 'Súhlasím so spracovaním mojej e-mailovej adresy na zasielanie upozornení na akcie podľa <a href="/sukromie/" target="_blank">zásad ochrany súkromia</a>. Súhlas môžem kedykoľvek odvolať.',
    adult: 'Mám aspoň 18 rokov.',
    hint: 'Pošleme ti potvrdzovací e-mail. Odber začne až po kliknutí na odkaz v ňom. Adresu za nás uchováva a e-maily odosiela služba Brevo.',
  },

  footer: {
    stores: 'Sledujeme letáky',
    nav: 'Odkazy v pätičke',
    deals: 'Aktuálne akcie',
    signup: 'Odber upozornení',
    privacy: 'Ochrana súkromia',
    terms: 'Podmienky používania',
    independent: 'Nezávislý neoficiálny projekt. Nie sme prepojení so spoločnosťami Monster Energy Company, Red Bull GmbH, HELL ENERGY Magyarország Kft., Semtex, Zlatá studňa, Caprio, Kaufland, BILLA, Lidl ani COOP Jednota, nie sme nimi sponzorovaní ani schválení. Uvedené názvy sú ochranné známky ich vlastníkov a používame ich len na označenie produktov a obchodov.',
    prices: 'Ceny zisťujeme automaticky z verejných letákov a môžu obsahovať chyby alebo sa líšiť podľa predajne. Záväzné sú vždy údaje v letáku a na predajni obchodu. Vysoký obsah kofeínu. Nevhodné pre deti, tehotné a dojčiace ženy.',
    checked: 'Letáky kontrolujeme dvakrát denne',
    last: 'naposledy',
    cookies: 'Bez cookies a sledovania.',
    photos: (credits, license) => `Fotky produktov pochádzajú z verejnej ponuky obchodov a výrobcov. Stena plechoviek v úvode: ${credits}, autor Oto Zapletal, ${license}, Wikimedia Commons, orezané. Písmo Schibsted Grotesk, SIL Open Font License.`,
  },

  email: {
    from: (date) => `Od ${date}`,
    valid: (date) => `Platí do ${date}`,
    all: 'Všetky akcie na stránke →',
    why: (site) => `Tento e-mail dostávaš, lebo si sa prihlásil(a) na odber upozornení na ${site}.`,
    unsubscribe: 'Odhlásiť sa',
    legal:
      'Táto služba nie je prepojená so spoločnosťami Monster Energy, Red Bull, HELL ENERGY, Semtex, Zlatá studňa, Caprio, Kaufland, BILLA, Lidl ani COOP Jednota. ' +
      'Ceny zisťujeme automaticky z letákov a môžu obsahovať chyby – záväzný je leták obchodu. ' +
      'Energetické nápoje: vysoký obsah kofeínu, nevhodné pre deti, tehotné a dojčiace ženy.',
    subjectOne: (name, store, price) => `⚡ ${name} v akcii v ${store}: ${price}`,
    subjectMany: (name, n) => `⚡ ${name} v akcii (${n} ${n < 5 ? 'ponuky' : 'ponúk'})`,
    heading: (name) => `${name} je v akcii`,
    welcome: 'Vitaj!',
    welcomeHeading: (name) => `Vitaj! ${name} je práve v akcii`,
    welcomeIntro: 'Ďakujeme za odber. Tieto akcie platia práve teraz – o ďalších ti dáme vedieť hneď, ako sa objavia v letákoch.',
  },
};

const cz = {
  or: 'nebo',
  nor: 'ani',
  and: 'a',
  description: (names) => `Automaticky sledujeme české letáky Kauflandu, Billy, Lidlu a Albertu a ukážeme ti, kdy jsou ${names} v akci.`,
  question: 'Je tvůj energeťák v akci?',
  tagline: 'je tvůj energeťák v akci?',
  share: (answer, names) => `${answer} Sledujeme, kdy je ${names} v akci v Kauflandu, Bille, Lidlu nebo Albertu.`,
  switcher: 'Země obchodů',
  cta: 'Chci upozornění',

  today: 'Dnes poslední den',
  tomorrow: 'Končí zítra',
  startsTomorrow: 'Začíná zítra',
  starts: (date) => `Začíná ${date}`,
  until: (date) => `do ${date}`,
  days: (n) => `Ještě ${n} ${plural(n, 'den', 'dny', 'dní')}`,
  can: 'Plechovka',
  bottle: 'Láhev',
  illustration: 'Ilustrační obrázek',
  verify: 'Ověřit v letáku',
  idle: 'Sledujeme, teď není v akci',

  yes: 'Ano.',
  yesRest: (name, price, store, date) => `${name} za ${price} v ${store}, do ${date}.`,
  soon: 'Už brzy.',
  soonRest: (name, date, store) => `${name} od ${date} v ${store}.`,
  no: 'Teď ne.',
  willWrite: 'Napíšeme ti, až bude.',
  checkBack: 'Letáky kontrolujeme dvakrát denně, podívej se sem znovu.',

  dealsHeading: 'V akci právě teď',
  dealsCount: (n, stores) => `${n} ${plural(n, 'akce', 'akce', 'akcí')} v ${stores}`,
  dealsNone: (names) => `${names} teď nejsou v akci`,
  checked: 'zkontrolováno',

  faqHeading: 'Časté otázky',
  faqIntro: (contact) => `Nenašel jsi odpověď? Napiš na ${contact}.`,
  faqEmail: [
    ['Kolik e-mailů mi přijde?', 'Jen když najdeme novou akci na značky, které sis vybral(a). Obvykle nanejvýš pár zpráv měsíčně.'],
    ['Co děláte s mým e-mailem?', 'Používáme ho jen na tato upozornění. Nikomu ho neprodáváme. Podrobnosti jsou v <a href="/sukromie/">zásadách ochrany soukromí</a> (slovensky).'],
    ['Jak se odhlásím?', 'V každém e-mailu je odkaz „Odhlásit se“. Jedním klikem se odhlásíš a už ti nic nepošleme.'],
  ],
  faq: [
    ['Odkud berete ceny?', 'Dvakrát denně automaticky přečteme veřejně dostupné letáky a nabídky na českých stránkách Kauflandu, Billy, Lidlu a Albertu. Program se může splést, proto u každé akce najdeš odkaz na ověření v letáku. Závazná je vždy cena na prodejně.'],
    ['Jste oficiální stránka některé značky nebo obchodu?', 'Ne. Jsme nezávislý fanouškovský projekt a s žádnou z těchto společností nejsme propojeni.'],
  ],

  signup: {
    heading: 'Chci vědět o akci jako první',
    intro: (what) => `Vyber si ${what}. E-mail přijde jen tehdy, když je některá z nich v českém letáku ve slevě.`,
    cans: 'plechovky',
    steps: (what) => [`Vybereš ${what} a zadáš e-mail`, 'Potvrdíš odkaz v e-mailu', 'Přijde zpráva, když je akce'],
    brands: 'Značky',
    soon: 'Již brzy',
    notYet: 'Odběr e-mailem pro české obchody spustíme už brzy.',
    email: 'Tvůj e-mail',
    placeholder: 'tvuj@email.cz',
    submit: 'Přihlásit odběr',
    honeypot: 'Nevyplňuj',
    consent: 'Souhlasím se zpracováním své e-mailové adresy k zasílání upozornění na akce podle <a href="/sukromie/" target="_blank">zásad ochrany soukromí</a>. Souhlas mohu kdykoli odvolat.',
    adult: 'Je mi alespoň 18 let.',
    hint: 'Pošleme ti potvrzovací e-mail. Odběr začne až po kliknutí na odkaz v něm. Adresu za nás uchovává a e-maily odesílá služba Brevo.',
  },

  footer: {
    stores: 'Sledujeme letáky',
    nav: 'Odkazy v patičce',
    deals: 'Aktuální akce',
    signup: 'Odběr upozornění',
    privacy: 'Ochrana soukromí (slovensky)',
    terms: 'Podmínky používání (slovensky)',
    independent: 'Nezávislý neoficiální projekt. Nejsme propojeni se společnostmi Monster Energy Company, Red Bull GmbH, HELL ENERGY Magyarország Kft., Semtex, Kaufland, BILLA, Lidl ani Albert, nejsme jimi sponzorováni ani schváleni. Uvedené názvy jsou ochranné známky jejich vlastníků a používáme je jen k označení produktů a obchodů.',
    prices: 'Ceny zjišťujeme automaticky z veřejných letáků a mohou obsahovat chyby nebo se lišit podle prodejny. Závazné jsou vždy údaje v letáku a na prodejně obchodu. Vysoký obsah kofeinu. Nevhodné pro děti, těhotné a kojící ženy.',
    checked: 'Letáky kontrolujeme dvakrát denně',
    last: 'naposledy',
    cookies: 'Bez cookies a sledování.',
    photos: (credits, license) => `Fotky produktů pocházejí z veřejné nabídky obchodů a výrobců. Stěna plechovek v úvodu: ${credits}, autor Oto Zapletal, ${license}, Wikimedia Commons, oříznuto. Písmo Schibsted Grotesk, SIL Open Font License.`,
  },

  email: {
    from: (date) => `Od ${date}`,
    valid: (date) => `Platí do ${date}`,
    all: 'Všechny akce na stránce →',
    why: (site) => `Tento e-mail dostáváš, protože ses přihlásil(a) k odběru upozornění na ${site}.`,
    unsubscribe: 'Odhlásit se',
    legal:
      'Tato služba není propojena se společnostmi Monster Energy, Red Bull, HELL ENERGY, Semtex, Kaufland, BILLA, Lidl ani Albert. ' +
      'Ceny zjišťujeme automaticky z letáků a mohou obsahovat chyby – závazný je leták obchodu. ' +
      'Energetické nápoje: vysoký obsah kofeinu, nevhodné pro děti, těhotné a kojící ženy.',
    subjectOne: (name, store, price) => `⚡ ${name} v akci v ${store}: ${price}`,
    subjectMany: (name, n) => `⚡ ${name} v akci (${n} ${n < 5 ? 'nabídky' : 'nabídek'})`,
    heading: (name) => `${name} je v akci`,
    welcome: 'Vítej!',
    welcomeHeading: (name) => `Vítej! ${name} je právě v akci`,
    welcomeIntro: 'Děkujeme za odběr. Tyto akce platí právě teď – o dalších ti dáme vědět hned, jak se objeví v letácích.',
  },
};

export const TEXTS = { sk, cz };
