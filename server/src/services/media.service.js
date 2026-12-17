/* MEDIA LIBRARY — business logic: names, listing and deleting of website files */
const path = require('path');
const files = require('./files.service');
const { MEDIA_FOLDER } = require('../constants');

const urlOf = (name) => `/uploads/${MEDIA_FOLDER}/${encodeURIComponent(name)}`;

const taken = new Set(); /* names of uploads that are still running */

/* "My Photo!.PNG" -> "media/My-Photo.png", or "media/My-Photo-1.png" if that exists */
async function uniquePath(original) {
  const extension = path.extname(original);
  const base = path.basename(original, extension)
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'file';

  for (let counter = 0; ; counter += 1) {
    const name = `${MEDIA_FOLDER}/${base}${counter ? `-${counter}` : ''}${extension.toLowerCase()}`;
    if (taken.has(name)) continue;
    taken.add(name);
    if (!(await files.find(name))) {
      setTimeout(() => taken.delete(name), 10 * 60 * 1000).unref();
      return name;
    }
    taken.delete(name);
  }
}

async function list() {
  const stored = await files.list(MEDIA_FOLDER);
  return stored.map((file) => {
    const name = file.filename.slice(MEDIA_FOLDER.length + 1);
    return {
      name,
      url: urlOf(name),
      size: file.length,
      sizeKB: Math.round(file.length / 1024),
      modifiedAt: file.uploadDate.toISOString(),
      extension: path.extname(name).toLowerCase()
    };
  });
}

/* returns true when a file was deleted */
async function remove(filename) {
  const removed = await files.remove(`${MEDIA_FOLDER}/${path.posix.basename(filename)}`);
  return removed > 0;
}

module.exports = { uniquePath, list, remove, urlOf };
