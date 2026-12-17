/*
|--------------------------------------------------------------------------
| STARTER CONTENT FOR A NEW, EMPTY DATABASE
|--------------------------------------------------------------------------
| db/starter/content.json (+ db/starter/media) is a copy of the website's
| content. It is loaded ONLY when the MongoDB database is still empty.
| A database that already has content is never touched.
|
| Refresh it from your current database with:   npm run save-starter
| It holds website content only - never applications, enquiries or accounts.
*/
const fs = require('fs');
const path = require('path');

const { Job, Location, SiteContent, SiteSetting, Language, Translation, AutoTranslation, Meta } = require('../models');
const files = require('./files.service');

const STARTER_DIR = path.join(__dirname, '..', 'data', 'starter');
const CONTENT_FILE = path.join(STARTER_DIR, 'content.json');
const MEDIA_DIR = path.join(STARTER_DIR, 'media');

const DONE = 'starter_loaded';

/* collection -> [model, fields that identify a document] */
const COLLECTIONS = {
  jobs: [Job, ['id']],
  locations: [Location, ['id']],
  site_content: [SiteContent, ['page']],
  site_settings: [SiteSetting, ['key']],
  languages: [Language, ['code']],
  translations: [Translation, ['langCode', 'key']],
  auto_translations: [AutoTranslation, ['langCode', 'sourceKey']]
};

/* Saves documents by their key: running it twice changes nothing. */
async function saveAll(Model, keys, documents) {
  for (let i = 0; i < documents.length; i += 500) {
    await Model.bulkWrite(documents.slice(i, i + 500).map((document) => ({
      replaceOne: {
        filter: Object.fromEntries(keys.map((key) => [key, document[key]])),
        replacement: document,
        upsert: true
      }
    })));
  }
}

async function loadIntoEmptyDatabase() {
  if (await Meta.exists({ key: DONE })) return;

  const hasContent = await SiteContent.exists({}) || await Job.exists({}) || await Location.exists({});
  /* unfinished = the first start was interrupted while loading */
  const unfinished = await Meta.exists({ key: 'starter_loading' });

  if ((!hasContent || unfinished) && fs.existsSync(CONTENT_FILE)) {
    await Meta.updateOne({ key: 'starter_loading' }, { $set: { value: 'true' } }, { upsert: true });
    const saved = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));

    for (const [target, source] of Object.entries(saved.media || {})) {
      if (!(await files.find(target))) await files.save(target, fs.createReadStream(path.join(MEDIA_DIR, source)));
    }
    for (const [name, [Model, keys]] of Object.entries(COLLECTIONS)) {
      await saveAll(Model, keys, saved.collections[name] || []);
    }
    for (const [key, value] of Object.entries(saved.meta || {})) {
      await Meta.updateOne({ key }, { $set: { value } }, { upsert: true });
    }
    await Meta.deleteOne({ key: 'starter_loading' });
    console.log('[DB] Empty database: the website content was loaded.');
  }

  await Meta.updateOne({ key: DONE }, { $set: { value: 'true' } }, { upsert: true });
}

module.exports = { loadIntoEmptyDatabase, saveAll, COLLECTIONS, CONTENT_FILE, MEDIA_DIR };
