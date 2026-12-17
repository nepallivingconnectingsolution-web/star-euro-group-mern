import { COUNTRY_CURRENCY } from '../data/currency';

/* "1200" for Greece becomes "€ 1200"; text without a number is shown as it was saved */
export function formatSalary(job) {
  const amount = String(job?.salary || '').replace(/[^0-9.,\s+-]/g, '').trim();
  const currency = COUNTRY_CURRENCY[job?.country];
  if (currency && amount) return `${currency} ${amount}`;
  return job?.salary || '—';
}
