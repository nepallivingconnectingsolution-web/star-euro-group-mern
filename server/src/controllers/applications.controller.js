/* APPLICATIONS — HTTP layer: candidates' forms and their documents */
const multer = require('multer');

const applications = require('../services/applications.service');
const files = require('../services/files.service');
const { handle } = require('../utils/http');
const { APPLICATION_MAX_MB } = require('../constants');

const notFound = (res) => res.status(404).json({ error: 'Application not found.' });

/* public: the website's application form */
exports.submit = handle('Failed to submit application', async (req, res) => {
  const result = await applications.submit(req.body, req.files);
  if (result.error) return res.status(400).json({ error: result.error });
  return res.status(201).json({ success: true, applicationId: result.id });
});

exports.list = handle('Unable to load applications.', async (req, res) => {
  res.json(await applications.list());
});

exports.getOne = handle('Unable to load application.', async (req, res) => {
  const application = await applications.findOne(req.params.id);
  if (!application) return notFound(res);
  return res.json(application);
});

/* a document: shown in the browser ("inline") or downloaded ("attachment") */
exports.sendDocument = (disposition) => handle('Unable to open applicant file.', async (req, res) => {
  const result = await applications.documentFor(req.params.id, req.params.type);
  if (result.notFound) return notFound(res);
  if (result.error) return res.status(result.status).json({ error: result.error });

  const { file, name } = result;
  return files.send(req, res, file, {
    'Content-Disposition': `${disposition}; filename="${name.replace(/[^\x20-\x7E]|["\\]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(name)}`,
    'Cache-Control': 'private, no-store'
  });
});

/* one small change: a function that checks the value and returns the changes */
const change = (message, pick) => handle(message, async (req, res) => {
  const outcome = pick(req.body || {});
  if (outcome.error) return res.status(400).json({ error: outcome.error });
  const updated = await applications.update(req.params.id, outcome.changes);
  if (!updated) return notFound(res);
  return res.json({ success: true, message: outcome.message });
});

exports.setStatus = change('Unable to update application status.', (body) => {
  const status = String(body.status || '').trim();
  if (!applications.STATUSES.has(status)) return { error: 'Invalid application status.' };
  return { changes: { status }, message: 'Application status updated.' };
});

exports.setNotes = change('Unable to save notes.', (body) => ({
  changes: { notes: typeof body.notes === 'string' ? body.notes.trim() : '' },
  message: 'Internal notes saved.'
}));

exports.setInterview = change('Unable to update interview information.', (body) => ({
  changes: { interviewDate: body.interviewDate ? String(body.interviewDate).trim() : null },
  message: 'Interview information updated.'
}));

exports.setRejection = change('Unable to update rejection information.', (body) => ({
  changes: { rejectionReason: (typeof body.rejectionReason === 'string' && body.rejectionReason.trim()) || null },
  message: 'Rejection information updated.'
}));

exports.setRating = change('Unable to save applicant rating.', (body) => {
  const rating = Number(body.internalRating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Rating must be between 1 and 5.' };
  }
  return { changes: { internalRating: rating }, message: 'Applicant rating saved.' };
});

exports.remove = handle('Unable to delete application.', async (req, res) => {
  const removed = await applications.remove(req.params.id);
  if (!removed) return notFound(res);
  return res.json({ success: true, message: 'Application removed from admin records.' });
});

/* upload errors of the application form */
exports.uploadError = (error, req, res, next) => {
  if (!error) return next();
  console.error('[APPLICATION] Upload error:', error.message);
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: `File is too large. Maximum size is ${APPLICATION_MAX_MB} MB.` });
  if (error instanceof multer.MulterError) return res.status(400).json({ error: error.message });
  return res.status(500).json({ error: 'Application upload failed.' });
};
