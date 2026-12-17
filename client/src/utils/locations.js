import { pagePath, toSlug } from './country';

/* the field of an office; the chosen language's translation is given by pick (the main text otherwise) */
const plainPick = (obj, field) => (obj && obj[field] != null ? obj[field] : '');

/* the name shown for an office: its display name, else its country */
export const locationName = (loc, pick = plainPick) => pick(loc, 'displayName') || loc.country || 'Location';

/* the address line of an office: its address, else its country */
export const locationAddress = (loc, pick = plainPick) => pick(loc, 'address') || loc.country || '';

/* the offices of the chosen country (all of them when no country is chosen) */
export const inChosenCountry = (locations, country) => (country
  ? (locations || []).filter((loc) => toSlug(loc.country) === country)
  : (locations || []));

/* the detail page of one office, inside the chosen country */
export const locationDetailPath = (loc, country) => `${pagePath('location-detail', country)}?id=${encodeURIComponent(loc.id || '')}`;
