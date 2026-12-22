/*
|--------------------------------------------------------------------------
| APPLICATIONS (candidates) — business logic
|--------------------------------------------------------------------------
*/
const path = require('path');

const { Application, Job, now } = require('../models');
const files = require('./files.service');
const { nextId } = require('./counter.service');
const { toId } = require('../utils/ids');
const { APPLICATION_DOCUMENTS: DOCUMENTS, APPLICATION_STATUSES } = require('../constants');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* adds the job's title and the links to the documents */
function present(application, job) {
  const out = { ...application, jobTitle: job ? job.title : null, jobCountry: job ? job.country : null };
  Object.entries(DOCUMENTS).forEach(([type, { field, url }]) => {
    out[url] = application[field] ? `/api/applications/${application.id}/file/${type}` : null;
  });
  return out;
}

async function list() {
  const applications = await Application.find().sort({ createdAt: -1 }).lean();
  const ids = [...new Set(applications.map((a) => a.jobId).filter(Boolean))];
  const jobs = new Map((await Job.find({ id: { $in: ids } }).lean()).map((job) => [job.id, job]));
  return applications.map((a) => present(a, jobs.get(a.jobId)));
}

async function findOne(idParam) {
  const application = await Application.findOne({ id: toId(idParam) }).lean();
  if (!application) return null;
  const job = application.jobId ? await Job.findOne({ id: application.jobId }).lean() : null;
  return present(application, job);
}

/* the website's application form: the text fields plus the uploaded files */
async function submit(body = {}, uploaded = {}) {
  const value = (name) => (typeof body[name] === 'string' ? body[name].trim() : '');

  if (!value('fullName') || !value('phone') || !value('email')) {
    await removeUploaded(uploaded);
    return { error: 'fullName, phone and email are required' };
  }

  if (!EMAIL_PATTERN.test(value('email'))) {
    await removeUploaded(uploaded);
    return { error: 'Please enter a valid email address.' };
  }

  const job = value('jobId') ? await Job.findOne({ id: value('jobId') }).lean() : null;
  if (value('jobId') && (!job || job.status !== 'published')) {
    await removeUploaded(uploaded);
    return { error: 'This job is not accepting applications.' };
  }
  const stored = {};
  Object.entries(DOCUMENTS).forEach(([type, { field }]) => {
    const file = uploaded[type] && uploaded[type][0];
    stored[field] = file ? file.path : null;
  });

  const id = await nextId('applications');
  await Application.create({
    id,
    jobId: job ? job.id : null,
    fullName: value('fullName'),
    phone: value('phone'),
    email: value('email'),
    position: job ? job.title : value('position') || null,
    passport: value('passport') || null,
    ...stored
  });

  return { id };
}

/* deletes files that were uploaded for a form that was not accepted */
async function removeUploaded(uploaded) {
  const sent = Object.values(uploaded || {}).flat();
  await Promise.all(sent.map((file) => files.remove(file.path)));
}

/* the stored file of one applicant, or a reason why it is not available */
async function documentFor(idParam, type) {
  const application = await Application.findOne({ id: toId(idParam) }).lean();
  if (!application) return { notFound: true };

  const document = Object.hasOwn(DOCUMENTS, type) ? DOCUMENTS[type] : null;
  if (!document) return { error: 'Invalid application file type.', status: 400 };

  const stored = application[document.field];
  if (!stored) return { error: 'This applicant did not upload this file.', status: 404 };

  const file = await files.find(`${document.folder}/${path.posix.basename(stored)}`);
  if (!file) return { error: 'This file is missing. Please ask the candidate to apply again.', status: 404 };

  return { file, name: path.posix.basename(stored) };
}

/* changes one or more fields of an application; false when it does not exist */
async function update(idParam, changes) {
  const result = await Application.updateOne({ id: toId(idParam) }, { $set: { ...changes, updatedAt: now() } });
  return result.matchedCount > 0;
}

async function remove(idParam) {
  const result = await Application.deleteOne({ id: toId(idParam) });
  return result.deletedCount > 0;
}

module.exports = {
  list, findOne, submit, documentFor, update, remove, removeUploaded,
  DOCUMENTS, STATUSES: APPLICATION_STATUSES
};
