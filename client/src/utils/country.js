/*
 * Country pages: /greece is the home page for Greece, /greece/jobs the jobs
 * page for Greece. The first part of the address is a country when it is not
 * one of the website's own pages.
 */
export const SITE_PAGES = [
  'about', 'services', 'jobs', 'job-detail', 'locations',
  'location-detail', 'contact', 'privacy-policy'
];

const NOT_COUNTRY = new Set(['', 'index', '404', ...SITE_PAGES]);
let knownCountries = null;

export const toSlug = (name) => String(name || '').trim().toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function setKnownCountries(list) {
  if (!Array.isArray(list)) return;
  knownCountries = new Set(list.map((loc) => toSlug(loc && loc.country)).filter(Boolean));
}

export function countryFromPath(pathname) {
  const first = String(pathname || '/').replace(/^\/+|\/+$/g, '').split('/')[0].toLowerCase().replace(/\.html$/, '');
  if (NOT_COUNTRY.has(first)) return '';
  if (knownCountries && !knownCountries.has(first)) return '';
  return first;
}

/* the same page address, inside the given country (or the master website when country is empty) */
export function pagePath(page, country = '') {
  const parts = [country, page].filter(Boolean);
  return `/${parts.join('/')}`.replace(/\/$/, '') || '/';
}

/* the website page a path shows: 'home', 'about', 'jobs', 'job-detail' ... (the country part is skipped) */
export function pageSlugFromPath(pathname) {
  const parts = String(pathname || '/')
    .replace(/^\/+|\/+$/g, '')
    .split('/')
    .filter(Boolean)
    .map((part) => part.toLowerCase().replace(/\.html$/, ''));
  const rest = countryFromPath(pathname) ? parts.slice(1) : parts;
  return SITE_PAGES.includes(rest[0]) ? rest[0] : 'home';
}
