/*
 * Website texts and page settings.
 *   site_content   texts of each page (one document per page + country)
 *               page = "home", or "home__country__greece" for a country's own version
 *   site_settings  Page Settings (phone, social links, footer, map ...)
 */
const { defineModel, text, unique, now, Mixed } = require('./base');

const SiteContent = defineModel('SiteContent', 'site_content', {
  page: { type: String, required: true },
  content: { type: Mixed, default: () => ({}) },
  updatedAt: { type: String, default: now }
}, [[{ page: 1 }, unique]]);

const SiteSetting = defineModel('SiteSetting', 'site_settings', {
  key: { type: String, required: true },
  value: { type: Mixed, default: '' },
  updatedAt: { type: String, default: now }
}, [[{ key: 1 }, unique]]);

module.exports = { SiteContent, SiteSetting, text };
