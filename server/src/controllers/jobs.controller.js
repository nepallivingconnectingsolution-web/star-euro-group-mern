/* JOBS — HTTP layer: reads the request, calls the jobs service, sends the answer */
const jobs = require('../services/jobs.service');
const { handle } = require('../utils/http');

const context = (req) => ({ adminEmail: req.admin && req.admin.email, ip: req.ip, userAgent: req.get('user-agent') });

const notFound = (res) => res.status(404).json({ error: 'Job not found.' });

/* sends the service's result: not found, a validation error, or the job */
function answer(res, result, status = 200) {
  if (result.notFound) return notFound(res);
  if (result.error) return res.status(400).json({ error: result.error });
  return res.status(status).json(result.job);
}

exports.listPublished = handle('Unable to load jobs.', async (req, res) => {
  res.json(await jobs.listPublished(req.query));
});

exports.adminList = handle('Unable to load admin jobs.', async (req, res) => {
  res.json(await jobs.listAll(req.query));
});

exports.getPublished = handle('Unable to load job.', async (req, res) => {
  const job = await jobs.findPublished(req.params.id);
  if (!job) return notFound(res);
  return res.json(job);
});

exports.create = handle('Unable to create job.', async (req, res) => {
  answer(res, await jobs.create(req.body, context(req)), 201);
});

exports.update = handle('Unable to update job.', async (req, res) => {
  answer(res, await jobs.update(req.params.id, req.body, context(req)));
});

exports.setStatus = handle('Unable to update job status.', async (req, res) => {
  answer(res, await jobs.setStatus(req.params.id, req.body, context(req)));
});

exports.setFeatured = handle('Unable to update featured status.', async (req, res) => {
  answer(res, await jobs.setFeatured(req.params.id, req.body, context(req)));
});

exports.setOrder = handle('Unable to update job order.', async (req, res) => {
  answer(res, await jobs.setOrder(req.params.id, req.body, context(req)));
});

exports.restore = handle('Unable to restore job.', async (req, res) => {
  answer(res, await jobs.restore(req.params.id, context(req)));
});

exports.duplicate = handle('Unable to duplicate job.', async (req, res) => {
  const result = await jobs.duplicate(req.params.id, context(req));
  answer(res, result, 201);
});

exports.saveImage = handle('Unable to save job image.', async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please select an image to upload.' });
  const result = await jobs.saveImage(req.params.id, req.file, context(req));
  if (result.notFound) return notFound(res);
  return res.json(result.job);
});

exports.clearImage = handle('Unable to remove job image.', async (req, res) => {
  const result = await jobs.clearImage(req.params.id, context(req));
  if (result.notFound) return notFound(res);
  return res.json({ success: true, message: 'Job image removed.' });
});

exports.archive = handle('Unable to archive job.', async (req, res) => {
  const result = await jobs.archive(req.params.id, context(req));
  if (result.notFound) return notFound(res);
  return res.json({ success: true, message: 'Job archived successfully.' });
});
