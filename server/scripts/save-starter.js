/* npm run save-starter : copies the website content in MongoDB to db/starter (see db/starter.js). */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');

const { connect } = require('../src/config/database');
const { COLLECTIONS, CONTENT_FILE, MEDIA_DIR } = require('../src/services/starter.service');
const { Meta } = require('../src/models');
const files = require('../src/services/files.service');

const readAll = async (file) => {
  const parts = [];
  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });
  for await (const part of bucket.openDownloadStream(file._id)) parts.push(part);
  return Buffer.concat(parts);
};

async function main() {
  await connect();
  const content = { collections: {}, meta: {}, media: {} };

  for (const [name, [Model]] of Object.entries(COLLECTIONS)) content.collections[name] = await Model.find().lean();
  const flags = await Meta.find({ key: /^(content_defaults_v1$|language_added_)/ }).lean();
  flags.forEach((flag) => { content.meta[flag.key] = flag.value; });

  /* pictures and videos the content really uses; identical files are stored once */
  const used = new Set(JSON.stringify(content.collections).match(/\/uploads\/[^"'\\\s)?]+/g) || []);
  content.collections.jobs.forEach((job) => { if (job.imagePath && !/^https?:/.test(job.imagePath)) used.add(`/uploads/${job.imagePath}`); });

  fs.rmSync(MEDIA_DIR, { recursive: true, force: true });
  fs.mkdirSync(MEDIA_DIR, { recursive: true });

  for (const url of used) {
    const target = decodeURIComponent(url.replace('/uploads/', ''));
    const file = await files.find(target);
    if (!file) {
      console.warn(`  file not found, skipped: ${url}`);
      continue;
    }
    const data = await readAll(file);
    const name = crypto.createHash('sha1').update(data).digest('hex').slice(0, 12) + path.extname(target).toLowerCase();
    fs.writeFileSync(path.join(MEDIA_DIR, name), data);
    content.media[target] = name;
  }

  fs.writeFileSync(CONTENT_FILE, `${JSON.stringify(content, null, 1)}\n`);
  console.log(`Saved db/starter/content.json with ${Object.keys(content.media).length} picture(s).`);
}

main()
  .catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
