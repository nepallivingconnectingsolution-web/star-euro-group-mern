/*
|--------------------------------------------------------------------------
| npm run import-sqlite [-- <folder>] [-- --replace]
|--------------------------------------------------------------------------
| Copies everything from the OLD SQLite database into MongoDB, once:
| jobs, countries, page texts, settings, languages, translations,
| applications, enquiries, admin accounts and all uploaded files.
|
| <folder> holds stargroup.db and (optionally) uploads/. Without it the newest
| stargroup.db of these is used: DATA_DIR, ~/star-group-data/*, old-sqlite/
|
| The old database is only read. If MongoDB already has applications,
| enquiries or an earlier import, nothing happens unless you add --replace.
*/
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const fs = require('fs');
const os = require('os');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const mongoose = require('mongoose');

const { connect, explain } = require('../src/config/database');
const models = require('../src/models');
const files = require('../src/services/files.service');
const { saveAll, COLLECTIONS } = require('../src/services/starter.service');
const { applyOnce } = require('../src/services/content-defaults.service');

const { Application, Contact, AdminUser, AuditLog, Meta, Counter } = models;

const parse = (value, fallback) => {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  try { return JSON.parse(value); } catch (error) { return fallback; }
};
const list = (value) => { const out = parse(value, []); return Array.isArray(out) ? out : []; };

/* SQLite wrote "2026-12-03 10:26:40" (UTC) */
const isoDate = (value) => (/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(value || '') ? `${value.replace(' ', 'T')}.000Z` : value);

/* texts that contained JSON become real lists and objects */
const CONVERT = {
  locations: (row) => ({
    ...row,
    gallery: list(row.gallery),
    videos: list(row.videos),
    extraSections: list(row.extraSections),
    translations: parse(row.translations, {}) || {}
  }),
  site_content: (row) => ({ ...row, content: parse(row.content, {}) || {} }),
  site_settings: (row) => {
    let value = parse(row.value, row.value);
    if (typeof value === 'string') value = parse(value, value);
    return { ...row, value };
  },
  audit_logs: (row) => ({ ...row, details: parse(row.details, row.details) })
};

const convertRow = (table, row) => {
  const out = { ...row };
  ['createdAt', 'updatedAt', 'publishedAt', 'deletedAt'].forEach((key) => { if (out[key]) out[key] = isoDate(out[key]); });
  return CONVERT[table] ? CONVERT[table](out) : out;
};

function findFolder() {
  const given = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
  if (given) return path.resolve(given);

  const root = path.join(os.homedir(), 'star-group-data');
  const inHome = fs.existsSync(root) ? fs.readdirSync(root).map((name) => path.join(root, name)) : [];
  const changed = (folder) => Math.max(...['', '-wal'].map((end) => {
    try { return fs.statSync(path.join(folder, `stargroup.db${end}`)).mtimeMs; } catch (error) { return 0; }
  }));

  return [process.env.DATA_DIR, ...inHome, path.join(__dirname, '..', 'old-sqlite')]
    .filter((folder) => folder && fs.existsSync(path.join(folder, 'stargroup.db')))
    .sort((a, b) => changed(b) - changed(a))[0];
}

function walk(folder, base = folder) {
  if (!fs.existsSync(folder)) return [];
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) return walk(full, base);
    return entry.isFile() && !entry.name.startsWith('.') ? [path.relative(base, full).split(path.sep).join('/')] : [];
  });
}

/* works on a copy, so the old files are never changed */
function readSqlite(folder) {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), 'star-import-'));
  ['', '-wal'].forEach((end) => {
    const from = path.join(folder, `stargroup.db${end}`);
    if (fs.existsSync(from)) fs.copyFileSync(from, path.join(copy, `stargroup.db${end}`));
  });
  const old = new DatabaseSync(path.join(copy, 'stargroup.db'));
  const tables = new Set(old.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((row) => row.name));
  const data = {};
  tables.forEach((table) => { data[table] = old.prepare(`SELECT * FROM "${table}"`).all().map((row) => convertRow(table, row)); });
  old.close();
  fs.rmSync(copy, { recursive: true, force: true });
  return (table) => data[table] || [];
}

async function main() {
  const folder = findFolder();
  if (!folder || !fs.existsSync(path.join(folder, 'stargroup.db'))) {
    throw new Error('No stargroup.db found. Give its folder:  npm run import-sqlite -- "C:\\path\\to\\folder"');
  }

  await connect();
  console.log(`Reading ${folder}`);

  const inUse = await Application.exists({}) || await Contact.exists({}) || await Meta.exists({ key: 'sqlite_imported' });
  if (inUse && !process.argv.includes('--replace')) {
    throw new Error('MongoDB already has data, so nothing was imported. To overwrite it with the old data:  npm run import-sqlite -- --replace');
  }

  await Promise.all(Object.values(models).filter((m) => m.createIndexes).map((m) => m.createIndexes()));
  const rows = readSqlite(folder);

  /* website content: exactly as in the old database */
  for (const [table, [Model, keys]] of Object.entries(COLLECTIONS)) {
    const documents = rows(table);
    if (!documents.length) continue;
    await Model.deleteMany({});
    await saveAll(Model, keys, documents);
    console.log(`  ${String(documents.length).padStart(5)}  ${table}`);
  }

  /* people */
  for (const [table, Model, keys] of [['applications', Application, ['id']], ['contacts', Contact, ['id']]]) {
    await saveAll(Model, keys, rows(table));
    console.log(`  ${String(rows(table).length).padStart(5)}  ${table}`);
  }
  if (rows('admin_users').length) {
    await AdminUser.deleteMany({});
    await saveAll(AdminUser, ['id'], rows('admin_users'));
    console.log(`  ${String(rows('admin_users').length).padStart(5)}  admin_users (same e-mail and password as before)`);
  }
  if (!(await AuditLog.exists({}))) {
    const logs = rows('audit_logs').map(({ id, ...log }) => log);
    if (logs.length) await AuditLog.insertMany(logs);
  }

  for (const [name, Model] of [['applications', Application], ['contacts', Contact], ['admin_users', AdminUser]]) {
    const last = await Model.findOne().sort({ id: -1 }).lean();
    await Counter.updateOne({ name }, { $max: { value: last ? last.id : 0 } }, { upsert: true });
  }

  /* one-time steps that were already done in the old database */
  const done = new Set(['starter_loaded', 'sqlite_imported']);
  const oldFlags = new Set([...rows('system_meta'), ...rows('i18n_meta')].map((row) => row.key));
  oldFlags.forEach((key) => { if (key.startsWith('language_added_')) done.add(key); });
  if (oldFlags.has('languages_seeded')) ['en', 'hi', 'ar', 'ne', 'zh', 'de'].forEach((code) => done.add(`language_added_${code}`));
  await Meta.deleteMany({ key: 'content_defaults_v1' });
  if (oldFlags.has('content_defaults_v1')) done.add('content_defaults_v1');
  for (const key of done) await Meta.updateOne({ key }, { $set: { value: 'true' } }, { upsert: true });
  await applyOnce();

  /* uploaded files */
  const uploads = path.join(folder, 'uploads');
  const names = walk(uploads);
  let copied = 0;
  for (const name of names) {
    const from = path.join(uploads, ...name.split('/'));
    const existing = await files.find(name);
    if (existing && existing.length === fs.statSync(from).size) continue;
    await files.remove(name);
    await files.save(name, fs.createReadStream(from));
    copied += 1;
    console.log(`  file ${copied}: ${name}`);
  }
  console.log(`Done. ${names.length} file(s) are in MongoDB (${copied} copied now).`);
}

if (require.main === module) {
  main()
    .catch((error) => {
      console.error(`\nNot imported: ${error.message}\n${explain(error)}`);
      process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
}

module.exports = { convertRow };
