/*
|--------------------------------------------------------------------------
| JOBS — business logic
|--------------------------------------------------------------------------
| Functions return plain results ({ error }, { notFound } or { job }); the
| controller turns them into HTTP answers.
*/
const { Job, AuditLog, now } = require('../models');
const files = require('./files.service');
const { JOB_STATUSES } = require('../constants');
const { slugify, escapeRegex } = require('../utils/text');

const NOT_DELETED = { deletedAt: { $in: [null, ''] } };
const PUBLISHED = { status: 'published', ...NOT_DELETED };

const toFlag = (value) => (value === true || value === 1 || value === '1' || value === 'true' ? 1 : 0);

const toStatus = (value) => {
  const status = String(value || 'draft').trim().toLowerCase();
  return JOB_STATUSES.includes(status) ? status : 'draft';
};

/* free value for the field "id" or "slug": welder-greece, welder-greece-2 ... */
async function freeName(field, title, country, exceptId) {
  const base = slugify(`${title}-${country}`) || `job-${Date.now()}`;
  for (let counter = 1; ; counter += 1) {
    const name = counter === 1 ? base : `${base}-${counter}`;
    const taken = await Job.exists({ [field]: name, ...(exceptId ? { id: { $ne: exceptId } } : {}) });
    if (!taken) return name;
  }
}

function fromForm(body = {}, existing = {}) {
  const text = (field, fallback = '') => String(body[field] ?? existing[field] ?? fallback).trim();
  const number = (field) => Number.parseInt(body[field] ?? existing[field] ?? 0, 10) || 0;

  const job = {
    title: text('title'),
    country: text('country'),
    flagEmoji: text('flagEmoji', '🌍') || '🌍',
    vacancies: Math.max(1, number('vacancies')),
    deadline: text('deadline', 'Open until filled'),
    featured: toFlag(body.featured ?? existing.featured),
    displayOrder: number('displayOrder'),
    status: toStatus(body.status ?? existing.status)
  };
  ['salary', 'extras', 'hours', 'experience', 'documents', 'employerInfo', 'summary', 'description', 'seoTitle', 'seoDescription']
    .forEach((field) => { job[field] = text(field); });
  return job;
}

function problemWith(job) {
  if (!job.title) return 'Job title is required.';
  if (!job.country) return 'Country is required.';
  return '';
}

/* the page receives true/false and the full picture address of the image */
function present(job) {
  if (!job) return null;
  const image = job.imagePath || '';
  return {
    ...job,
    featured: Boolean(job.featured),
    imageUrl: !image ? null : /^https?:\/\//.test(image) ? image : `/uploads/${image.replace(/^\/+/, '')}`
  };
}

/* an audit problem must never break the admin's work */
function audit(context, action, entityId, details = null) {
  AuditLog.create({
    adminEmail: (context && context.adminEmail) || 'unknown',
    action,
    entityType: 'job',
    entityId: String(entityId),
    details,
    ipAddress: (context && context.ip) || null,
    userAgent: (context && context.userAgent) || null
  }).catch((error) => console.error('[AUDIT]', error.message));
}

/* publishing a job sets the date; un-publishing keeps it */
const publishedAt = (status, existing) => (
  status === 'published' && existing.status !== 'published' ? now() : existing.publishedAt
);

/* only pictures uploaded for jobs; never something from the media library */
const removeImage = (imagePath) => (
  /^jobs\//.test(imagePath || '') ? files.remove(imagePath).catch((error) => console.warn('[JOBS] Old image:', error.message)) : null
);

/* ------------------------------ public ------------------------------ */

async function listPublished({ country } = {}) {
  const filter = { ...PUBLISHED };
  if (country) filter.country = new RegExp(`^${escapeRegex(String(country).trim())}$`, 'i');
  const jobs = await Job.find(filter).sort({ featured: -1, displayOrder: 1, publishedAt: -1, createdAt: -1, _id: 1 }).lean();
  return jobs.map(present);
}

async function findPublished(idOrSlug) {
  const job = await Job.findOne({ ...PUBLISHED, $or: [{ id: idOrSlug }, { slug: idOrSlug }] }).lean();
  return job ? present(job) : null;
}

/* ------------------------------ admin ------------------------------ */

async function listAll({ status, country, search, featured } = {}) {
  const filter = { ...NOT_DELETED };
  if (JOB_STATUSES.includes(status)) filter.status = status;
  if (country) filter.country = String(country);
  if (featured === '1' || featured === 'true') filter.featured = 1;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = ['title', 'country', 'salary', 'summary', 'employerInfo'].map((field) => ({ [field]: pattern }));
  }
  const jobs = await Job.find(filter).sort({ featured: -1, displayOrder: 1, updatedAt: -1, createdAt: -1, _id: 1 }).lean();
  return jobs.map(present);
}

async function findById(id) {
  return Job.findOne({ id }).lean();
}

async function create(body, context) {
  const job = fromForm(body);
  const problem = problemWith(job);
  if (problem) return { error: problem };

  const id = await freeName('id', job.title, job.country);
  await Job.create({
    ...job,
    id,
    slug: await freeName('slug', job.title, job.country),
    publishedAt: job.status === 'published' ? now() : null
  });
  audit(context, 'created', id, { title: job.title, country: job.country, status: job.status });
  return { job: present(await Job.findOne({ id }).lean()) };
}

/* PUT: the whole form; missing fields keep their old value */
async function update(id, body, context) {
  const existing = await findById(id);
  if (!existing) return { notFound: true };

  const job = fromForm(body, existing);
  const problem = problemWith(job);
  if (problem) return { error: problem };

  audit(context, 'updated', existing.id, { previousStatus: existing.status, newStatus: job.status });
  const changes = {
    ...job,
    slug: existing.slug || await freeName('slug', job.title, job.country, existing.id),
    publishedAt: publishedAt(job.status, existing)
  };
  return { job: await applyChanges(existing, changes) };
}

/* saves changes to one job and returns it as the website shows it */
async function applyChanges(existing, changes) {
  const updated = await Job.findOneAndUpdate(
    { id: existing.id },
    { $set: { ...changes, updatedAt: now() } },
    { returnDocument: 'after' }
  ).lean();
  return present(updated);
}

/* a small change (status, featured, order, restore): found, audited, saved */
async function quickChange(id, context, action) {
  const existing = await findById(id);
  if (!existing) return { notFound: true };
  const result = action(existing);
  if (result.error) return { error: result.error };
  audit(context, result.auditAction, existing.id, result.auditDetails);
  return { job: await applyChanges(existing, result.changes) };
}

function setStatus(id, body, context) {
  return quickChange(id, context, (existing) => {
    const status = toStatus(body.status);
    return {
      changes: { status, publishedAt: publishedAt(status, existing) },
      auditAction: `status:${status}`,
      auditDetails: { previousStatus: existing.status, newStatus: status }
    };
  });
}

function setFeatured(id, body, context) {
  return quickChange(id, context, () => {
    const featured = toFlag(body.featured);
    return { changes: { featured }, auditAction: featured ? 'featured' : 'unfeatured' };
  });
}

function setOrder(id, body, context) {
  return quickChange(id, context, () => {
    const displayOrder = Number.parseInt(body.displayOrder, 10);
    if (!Number.isFinite(displayOrder)) return { error: 'displayOrder must be a number.' };
    return { changes: { displayOrder }, auditAction: 'reordered', auditDetails: { displayOrder } };
  });
}

function restore(id, context) {
  return quickChange(id, context, () => ({
    changes: { status: 'draft', deletedAt: null },
    auditAction: 'restored'
  }));
}

async function duplicate(id, context) {
  const existing = await findById(id);
  if (!existing) return { notFound: true };

  const title = `${existing.title} (Copy)`;
  const newId = await freeName('id', title, existing.country);
  await Job.create({
    ...existing,
    id: newId,
    title,
    slug: await freeName('slug', title, existing.country),
    status: 'draft',
    featured: 0,
    imagePath: null,
    publishedAt: null,
    deletedAt: null,
    createdAt: now(),
    updatedAt: now()
  });
  audit(context, 'duplicated', newId, { sourceJobId: existing.id });
  return { job: present(await Job.findOne({ id: newId }).lean()) };
}

/* ------------------------------ image ------------------------------ */

/* file: the uploaded image (already stored by the upload middleware) */
async function saveImage(id, file, context) {
  const before = await Job.findOneAndUpdate({ id }, { $set: { imagePath: file.path, updatedAt: now() } }).lean();
  if (!before) {
    await files.remove(file.path);
    return { notFound: true };
  }
  await removeImage(before.imagePath);
  audit(context, 'image_uploaded', before.id, { file: file.path });
  return { job: present(await Job.findOne({ id: before.id }).lean()) };
}

async function clearImage(id, context) {
  const before = await Job.findOneAndUpdate({ id }, { $set: { imagePath: null, updatedAt: now() } }).lean();
  if (!before) return { notFound: true };
  await removeImage(before.imagePath);
  audit(context, 'image_removed', before.id);
  return {};
}

/* ------------------------------ archive ------------------------------ */

async function archive(id, context) {
  const before = await Job.findOneAndUpdate(
    { id },
    { $set: { status: 'archived', featured: 0, deletedAt: now(), updatedAt: now() } }
  ).lean();
  if (!before) return { notFound: true };
  audit(context, 'archived', before.id, { title: before.title });
  return {};
}

module.exports = {
  listPublished, findPublished, listAll, findById, create, update, setStatus, setFeatured,
  setOrder, restore, duplicate, saveImage, clearImage, archive, AuditLog
};
