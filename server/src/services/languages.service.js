/*
|--------------------------------------------------------------------------
| LANGUAGES — business logic
|--------------------------------------------------------------------------
| Website languages, their dictionaries (built-in + admin + machine
| translations) and the background pre-warm of country languages.
*/
const path = require('path');

const { Language, Translation, AutoTranslation } = require('../models');
const { translateMany } = require('./translator.service');
const config = require('../config/i18n');

const { DEFAULTS, KEYS } = require(path.join(config, 'defaults'));
const { COUNTRY_LANGUAGE_CODES } = require(path.join(config, 'country-languages'));
const { SITE_STRINGS } = require(path.join(config, 'site-strings'));

const CODE_RE = /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/;
const RTL_CODES = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv']);

const isRtl = (code) => RTL_CODES.has(code.split('-')[0]);

/* a version stamp: open websites reload their texts when it changes */
async function version() {
  const newest = (Model) => Model.findOne().sort({ updatedAt: -1 }).lean();
  /* auto-translations are part of the stamp so open websites pick up new ones */
  const [language, translation, languages, automatic] = await Promise.all([
    newest(Language), newest(Translation), Language.countDocuments(), AutoTranslation.estimatedDocumentCount()
  ]);
  return `${(language && language.updatedAt) || ''}|${(translation && translation.updatedAt) || ''}|${languages}|d${KEYS.length}|a${automatic}`;
}

/* saves machine translations: [[English, translated], ...] */
async function saveAuto(langCode, pairs) {
  if (!pairs.length) return;
  const updatedAt = new Date().toISOString();
  await AutoTranslation.bulkWrite(pairs.map(([sourceKey, text]) => ({
    updateOne: {
      filter: { langCode, sourceKey },
      update: { $set: { translatedText: text.slice(0, 4000), updatedAt } },
      upsert: true
    }
  })), { ordered: false });
}

function serialize(row) {
  return {
    code: row.code,
    name: row.name,
    nativeName: row.nativeName,
    dir: row.dir === 'rtl' ? 'rtl' : 'ltr',
    isActive: Boolean(row.isActive),
    isDefault: Boolean(row.isDefault),
    displayOrder: row.displayOrder
  };
}

/* Make sure exactly one ACTIVE language is the default. */
async function ensureDefault() {
  const active = await Language.find({ isActive: 1 }).sort({ isDefault: -1, displayOrder: 1, code: 1 }).lean();

  await Language.updateMany({}, { $set: { isDefault: 0 } });
  if (active.length) {
    await Language.updateOne({ code: active[0].code }, { $set: { isDefault: 1 } });
  }
}

/* ---------------------------------- PUBLIC ---------------------------------- */

async function listActive() {
  const rows = await Language.find({ isActive: 1 }).sort({ displayOrder: 1, name: 1 }).lean();
  return { languages: rows.map(serialize), version: await version() };
}

/* the merged dictionary for one language: auto < built-in < admin */
async function dictionary(code) {
  const lang = await Language.findOne({ code }).lean();
  const dir = lang ? lang.dir : (isRtl(code) ? 'rtl' : 'ltr');

  const merged = {};
  (await AutoTranslation.find({ langCode: code }).lean()).forEach((r) => { merged[r.sourceKey] = r.translatedText; });
  Object.assign(merged, DEFAULTS[code] || {});
  (await Translation.find({ langCode: code }).lean()).forEach((r) => { merged[r.key] = r.value; });

  return { code, dir, version: await version(), strings: merged };
}

/* ---------------------------------- ADMIN ---------------------------------- */

async function listAll() {
  const rows = await Language.find().sort({ displayOrder: 1, name: 1 }).lean();
  const counts = await Translation.aggregate([{ $group: { _id: '$langCode', n: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [c._id, c.n]));

  return rows.map((row) => {
    const builtIn = DEFAULTS[row.code] ? Object.keys(DEFAULTS[row.code]).length : 0;
    return { ...serialize(row), builtInCount: builtIn, customCount: map[row.code] || 0, totalKeys: KEYS.length };
  });
}

/* every text with its built-in and admin translation; null when the language is unknown */
async function strings(code) {
  const lang = await Language.findOne({ code }).lean();
  if (!lang) return null;

  const builtIn = DEFAULTS[code] || {};
  const overrides = Object.fromEntries((await Translation.find({ langCode: code }).lean()).map((r) => [r.key, r.value]));

  const keySet = new Set(KEYS);
  Object.keys(overrides).forEach((k) => keySet.add(k));

  return {
    code,
    strings: [...keySet].map((key) => ({
      key,
      builtIn: builtIn[key] || '',
      value: overrides[key] !== undefined ? overrides[key] : '',
      custom: !KEYS.includes(key)
    }))
  };
}

/* null when the language is unknown; otherwise saves the texts (an empty text removes the translation) */
async function saveStrings(code, input) {
  const lang = await Language.findOne({ code }).lean();
  if (!lang) return null;

  const now = new Date().toISOString();
  const changes = [];

  Object.entries(input || {}).forEach(([key, value]) => {
    const k = String(key || '').trim();
    const v = String(value == null ? '' : value).trim();
    if (!k || k.length > 2000) return;
    const filter = { langCode: code, key: k };
    changes.push(v
      ? { updateOne: { filter, update: { $set: { value: v.slice(0, 4000), updatedAt: now } }, upsert: true } }
      : { deleteOne: { filter } });
  });
  if (changes.length) await Translation.bulkWrite(changes);

  return { version: await version() };
}

async function removeString(code, key) {
  await Translation.deleteOne({ langCode: code, key });
}

/* { error, status } | { language } */
async function add(body) {
  const code = String(body.code || '').trim().toLowerCase();
  const name = String(body.name || '').trim();
  const nativeName = String(body.nativeName || '').trim() || name;

  if (!CODE_RE.test(code)) return { error: 'Language code must be like "fr", "es" or "pt-br".', status: 400 };
  if (!name) return { error: 'Language name is required.', status: 400 };
  if (await Language.findOne({ code }).lean()) return { error: `Language "${code}" already exists.`, status: 409 };

  const dir = body.dir === 'rtl' || (body.dir === undefined && isRtl(code)) ? 'rtl' : 'ltr';
  const last = await Language.findOne().sort({ displayOrder: -1 }).lean();

  await Language.create({
    code,
    name: name.slice(0, 60),
    nativeName: nativeName.slice(0, 60),
    dir,
    displayOrder: last ? last.displayOrder + 1 : 0
  });

  await ensureDefault();
  return { language: serialize(await Language.findOne({ code }).lean()) };
}

/* null when unknown; { error, status } or { language } */
async function update(code, body = {}) {
  const row = await Language.findOne({ code }).lean();
  if (!row) return null;

  const name = body.name !== undefined ? String(body.name).trim() : row.name;
  const nativeName = body.nativeName !== undefined ? String(body.nativeName).trim() : row.nativeName;
  const dir = body.dir !== undefined ? (body.dir === 'rtl' ? 'rtl' : 'ltr') : row.dir;
  const isActive = body.isActive !== undefined ? (body.isActive ? 1 : 0) : row.isActive;
  const displayOrder = body.displayOrder !== undefined && Number.isFinite(Number(body.displayOrder)) ? Number(body.displayOrder) : row.displayOrder;

  if (!name) return { error: 'Language name is required.', status: 400 };

  if (!isActive && row.isActive) {
    const others = await Language.countDocuments({ isActive: 1, code: { $ne: code } });
    if (!others) return { error: 'At least one language must stay active.', status: 400 };
  }

  await Language.updateOne(
    { code },
    { $set: { name, nativeName: nativeName || name, dir, isActive, displayOrder, updatedAt: new Date().toISOString() } }
  );

  await ensureDefault();
  return { language: serialize(await Language.findOne({ code }).lean()) };
}

/* false when the language is unknown */
async function setDefault(code) {
  const row = await Language.findOne({ code }).lean();
  if (!row) return false;

  const now = new Date().toISOString();
  await Language.updateMany({}, { $set: { isDefault: 0 } });
  await Language.updateOne({ code }, { $set: { isDefault: 1, isActive: 1, updatedAt: now } });
  return true;
}

/* null when unknown; { error, status } or {} */
async function remove(code) {
  const row = await Language.findOne({ code }).lean();
  if (!row) return null;

  const remaining = await Language.countDocuments({ isActive: 1, code: { $ne: code } });
  if (!remaining) return { error: 'You cannot remove the last active language.', status: 400 };

  await Translation.deleteMany({ langCode: code });
  await Language.deleteOne({ code });
  /* bump the version stamp so open websites notice immediately */
  await Language.updateOne({ isDefault: 1 }, { $set: { updatedAt: new Date().toISOString() } });
  await ensureDefault();
  return {};
}

/* ---------------------------------- AUTO-TRANSLATE ---------------------------------- */
/*
 * Any text that has no built-in / admin translation is translated by
 * services/translator.service.js (several providers, retries) and saved in the
 * auto_translations collection, so each text is translated only ONCE for ever.
 */

function cleanText(item) {
  return String(item == null ? '' : item).replace(/\s+/g, ' ').trim();
}

/* the English texts in the order: admin, built-in, saved machine translation, providers */
async function resolveTranslations(uniqueTexts, target) {
  const builtIn = DEFAULTS[target] || {};
  const adminMap = Object.fromEntries((await Translation.find({ langCode: target }).lean()).map((r) => [r.key, r.value]));
  const autoMap = Object.fromEntries((await AutoTranslation.find({ langCode: target }).lean()).map((r) => [r.sourceKey, r.translatedText]));

  const out = {};
  const missing = [];
  for (const text of uniqueTexts) {
    if (adminMap[text]) out[text] = adminMap[text];
    else if (builtIn[text]) out[text] = builtIn[text];
    else if (autoMap[text]) out[text] = autoMap[text];
    else missing.push(text);
  }

  if (missing.length) {
    const translatedList = await translateMany(missing, target);
    const pairs = [];
    missing.forEach((src, i) => {
      const tr = translatedList[i];
      if (tr) {
        out[src] = tr;
        pairs.push([src, tr]);
      }
    });
    await saveAuto(target, pairs);
  }
  return out;
}

/* translates a list of texts into one language; an empty object for English or a bad code */
async function translate(rawTarget, rawTexts) {
  const target = String(rawTarget || '').trim().toLowerCase();
  if (!CODE_RE.test(target) || target === 'en') return { target, translations: {} };

  const uniqueTexts = [];
  const seen = new Set();
  for (const item of rawTexts) {
    const clean = cleanText(item);
    if (!clean || clean.length > 4000 || seen.has(clean)) continue;
    seen.add(clean);
    uniqueTexts.push(clean);
    if (uniqueTexts.length >= 80) break;
  }
  if (!uniqueTexts.length) return { target, translations: {} };

  return { target, translations: await resolveTranslations(uniqueTexts, target) };
}

/* ---------------------------------- PRE-WARM ---------------------------------- */
/*
 * In the background, translate every website text into every country
 * language once, so visitors never wait for (or lose) a translation.
 * Runs slowly, skips what is already saved, and can be turned off with
 * TRANSLATE_PREWARM=0 in .env.
 */

let prewarmRunning = false;

async function prewarmOne(code) {
  const builtIn = DEFAULTS[code] || {};
  const adminMap = Object.fromEntries((await Translation.find({ langCode: code }).lean()).map((r) => [r.key, 1]));
  const autoMap = Object.fromEntries((await AutoTranslation.find({ langCode: code }).lean()).map((r) => [r.sourceKey, 1]));

  const todo = KEYS
    .concat(SITE_STRINGS)
    .map(cleanText)
    .filter((k, i, arr) => k && arr.indexOf(k) === i && !k.startsWith('chatbot keywords:') && !builtIn[k] && !adminMap[k] && !autoMap[k]);

  /* short texts first: navigation, buttons and headings matter most */
  todo.sort((a, b) => a.length - b.length);

  for (let i = 0; i < todo.length; i += 25) {
    const slice = todo.slice(i, i + 25);
    const results = await translateMany(slice, code);
    const pairs = slice.map((src, k) => [src, results[k]]).filter(([, text]) => text);
    await saveAuto(code, pairs);
    if (!pairs.length) return false; /* providers unreachable right now — try again later */
    await new Promise((r) => setTimeout(r, 1500));
  }
  return true;
}

async function prewarmAll() {
  if (prewarmRunning || String(process.env.TRANSLATE_PREWARM) === '0') return;
  prewarmRunning = true;
  try {
    for (const code of COUNTRY_LANGUAGE_CODES) {
      if (code === 'en') continue;
      const ok = await prewarmOne(code);
      if (!ok) break;
    }
  } catch (error) {
    console.error('[I18N] Pre-warm stopped:', error.message);
  } finally {
    prewarmRunning = false;
  }
}

/* first run 20 s after start, then every 6 hours (fills gaps if a provider was down) */
function startPrewarm() {
  setTimeout(() => {
    prewarmAll();
    setInterval(prewarmAll, 6 * 60 * 60 * 1000).unref();
  }, 20000).unref();
}

module.exports = {
  version, listActive, dictionary, listAll, strings, saveStrings, removeString, add, update,
  setDefault, remove, translate, startPrewarm, CODE_RE
};
