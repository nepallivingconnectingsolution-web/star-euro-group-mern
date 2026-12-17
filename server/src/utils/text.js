/* small text helpers shared by the services */

/* "Welder Greece!" -> "welder-greece" (max 150 characters) */
const slugify = (value) => String(value || '').toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 150);

/* makes user text safe inside a RegExp */
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* makes user text safe inside an HTML e-mail */
const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

module.exports = { slugify, escapeRegex, escapeHtml };
