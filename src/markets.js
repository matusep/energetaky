// Trhy, medzi ktorými sa na stránke prepína vlajkami. Akcia bez poľa `market` je slovenská.
// Český trh sleduje len energeťáky, sirupy (/samo) sú len slovenské.
export const MARKETS = {
  sk: { name: 'Slovensko', code: 'SK', path: '/', lang: 'sk', locale: 'sk-SK', ogLocale: 'sk_SK', currency: 'EUR', stores: ['kaufland', 'billa', 'lidl', 'coop'] },
  cz: { name: 'Česko', code: 'CZ', path: '/cz/', lang: 'cs', locale: 'cs-CZ', ogLocale: 'cs_CZ', currency: 'CZK', stores: ['kaufland', 'billa', 'lidl', 'albert'] },
};

export const marketOf = (deal) => deal.market ?? 'sk';
