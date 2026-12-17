/*
 * Languages of the website and their translations.
 *   languages         website languages
 *   translations      translations edited by the admin
 *   auto_translations machine translations, saved once
 */
const { defineModel, unique, now } = require('./base');

const Language = defineModel('Language', 'languages', {
  code: { type: String, required: true },
  name: { type: String, required: true },
  nativeName: { type: String, required: true },
  dir: { type: String, default: 'ltr' },
  isActive: { type: Number, default: 1 },
  isDefault: { type: Number, default: 0 },
  displayOrder: { type: Number, default: 0 },
  updatedAt: { type: String, default: now }
}, [[{ code: 1 }, unique]]);

const Translation = defineModel('Translation', 'translations', {
  langCode: { type: String, required: true },
  key: { type: String, required: true },
  value: { type: String, required: true },
  updatedAt: { type: String, default: now }
}, [[{ langCode: 1, key: 1 }, unique]]);

const AutoTranslation = defineModel('AutoTranslation', 'auto_translations', {
  langCode: { type: String, required: true },
  sourceKey: { type: String, required: true },
  translatedText: { type: String, required: true },
  updatedAt: { type: String, default: now }
}, [[{ langCode: 1, sourceKey: 1 }, unique]]);

module.exports = { Language, Translation, AutoTranslation };
