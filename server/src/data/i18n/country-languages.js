/*
| Every language the website offers through a country (Greece -> el, Poland -> pl ...).
| Keep this list in step with COUNTRY_LANG_MAP in frontend/public/js/country-context.js.
| The server uses it to translate all website texts ahead of time (see routes/languages.js).
*/
const COUNTRY_LANGUAGE_CODES = [
  'el', 'sq', 'hy', 'sr', 'cnr', 'mk', 'ro', 'sk', 'pl', 'hr', 'mt', 'de', 'fr', 'it', 'es', 'pt',
  'bg', 'hu', 'cs', 'nl', 'bs', 'ru', 'ar', 'hi', 'ne', 'zh',
  'da', 'et', 'fi', 'lv', 'lt', 'lb', 'no', 'sl', 'sv', 'tr', 'uk'
];

module.exports = { COUNTRY_LANGUAGE_CODES };
