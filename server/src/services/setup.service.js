/* Runs at every start, before the server accepts visitors. Never overwrites saved data. */
const path = require('path');

const models = require('../models');
const { loadIntoEmptyDatabase } = require('./starter.service');
const { applyOnce } = require('./content-defaults.service');
const { DEFAULT_LANGUAGES } = require(path.join(require('../config/i18n'), 'defaults'));

/* Each built-in language is added once; one the admin removes later stays removed. */
async function addLanguages() {
  const { Language, Meta } = models;

  for (const language of DEFAULT_LANGUAGES) {
    const flag = `language_added_${language.code}`;
    if (await Meta.exists({ key: flag })) continue;

    if (!(await Language.exists({ code: language.code }))) {
      const last = await Language.findOne().sort({ displayOrder: -1 }).lean();
      await Language.create({ ...language, displayOrder: last ? last.displayOrder + 1 : 0 });
    }
    await Meta.updateOne({ key: flag }, { $set: { value: 'true' } }, { upsert: true });
  }
}

module.exports = async function setup() {
  await Promise.all(Object.values(models).filter((m) => m.createIndexes).map((m) => m.createIndexes()));
  await loadIntoEmptyDatabase();
  await applyOnce();
  await addLanguages();
};
