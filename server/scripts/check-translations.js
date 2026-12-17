/*
 * Checks that every English key in defaults.js has a translation for every
 * language and that {placeholders} survive. Missing arrows/dashes are only
 * reported as notes.
 *
 *   node frontend/i18n/check-translations.js
 *
 * Exits with code 1 if anything is missing or inconsistent.
 */

const { DEFAULTS, KEYS, NEW_KEYS, NEW_LANG_CODES, COUNTRY_ONLY_KEYS, COUNTRY_LANG_CODES, DEFAULT_LANGUAGES } = require('../src/data/i18n/defaults');

const newKeySet = new Set(NEW_KEYS);
/* Keys that only the country-website languages must have (country-strings.js). */
const countryOnlyKeys = new Set(COUNTRY_ONLY_KEYS);

const PLACEHOLDER = /\{[a-zA-Z]+\}/g;
const MARKS = ['→', '←', '…', '*', '•', '—', '|'];
let problems = 0;
let warnings = 0;

function fail(message) {
  problems += 1;
  console.error('  ✗ ' + message);
}

/* Punctuation differences can be deliberate (e.g. Arabic drops → in RTL text). */
function warn(message) {
  warnings += 1;
  console.warn('  ! ' + message);
}

const codes = DEFAULT_LANGUAGES.map(l => l.code).filter(c => c !== 'en');

codes.forEach(code => {
  const dict = DEFAULTS[code] || {};
  /* Chatbot / 404 / title strings are only required for the newer languages. */
  let required = NEW_LANG_CODES.includes(code) ? KEYS : KEYS.filter(k => !newKeySet.has(k));
  if (!COUNTRY_LANG_CODES.includes(code)) {
    required = required.filter(k => !countryOnlyKeys.has(k));
  }
  const missing = required.filter(k => !dict[k]);
  console.log(`${code}: ${required.length - missing.length}/${required.length} translated`);
  missing.forEach(k => fail(`${code} missing: "${k.slice(0, 60)}"`));

  required.forEach(key => {
    const value = dict[key];
    if (!value) return;

    const wantPh = (key.match(PLACEHOLDER) || []).sort().join(',');
    const havePh = (value.match(PLACEHOLDER) || []).sort().join(',');
    if (wantPh !== havePh) fail(`${code} placeholders differ for "${key.slice(0, 50)}": ${wantPh} vs ${havePh}`);

    MARKS.forEach(mark => {
      if (key.includes(mark) && !value.includes(mark)) {
        warn(`${code} has no "${mark}" in "${key.slice(0, 50)}"`);
      }
    });

    if (/^\s|\s$/.test(value)) fail(`${code} has stray whitespace: "${value.slice(0, 40)}"`);
  });
});

if (problems) {
  console.error(`\n${problems} problem(s) found.`);
  process.exit(1);
}
console.log('\nAll translations complete and consistent.');
