import { MARKETS } from './markets.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** „1,79 €“ alebo pri českom trhu „32,90 Kč“. */
export function formatPrice(cents, market = 'sk') {
  const { locale, currency } = MARKETS[market];
  return (cents / 100).toLocaleString(locale, { style: 'currency', currency });
}

export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d}. ${m}. ${y}`;
}

/** „3. 11.“ – krátky dátum bez roka. */
export const shortDate = (iso) => formatDate(iso).replace(/ \d{4}$/, '');

export const formatDateTime = (iso, market = 'sk') =>
  new Date(iso).toLocaleString(MARKETS[market].locale, { timeZone: 'Europe/Bratislava', dateStyle: 'short', timeStyle: 'short' });

export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Bratislava' });

const LOCATIVE = {
  sk: { kaufland: 'Kauflande', billa: 'Bille', lidl: 'Lidli', coop: 'COOP Jednote' },
  cz: { kaufland: 'Kauflandu', billa: 'Bille', lidl: 'Lidlu', albert: 'Albertu' },
};
/** „v Kauflande“, „v Bille“, „v Lidli“, „v COOP Jednote“; po česky „v Kauflandu“, „v Albertu“ */
export const storeLocative = (store, market = 'sk') => LOCATIVE[market][store];

export function discountPercent(deal) {
  if (!deal.regularPriceCents || deal.regularPriceCents <= deal.priceCents) return null;
  return Math.round((1 - deal.priceCents / deal.regularPriceCents) * 100);
}
