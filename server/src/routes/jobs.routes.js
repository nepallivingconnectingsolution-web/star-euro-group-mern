/*
|--------------------------------------------------------------------------
| JOBS — endpoints (mounted at /api/jobs)
|--------------------------------------------------------------------------
| Public:
|   GET    /api/jobs                 published jobs (?country=Greece)
|   GET    /api/jobs/:id             one published job (id or slug)
| Admin:
|   GET    /api/jobs/admin/all       (?status= &country= &featured=1 &search=)
|   POST   /api/jobs
|   PUT    /api/jobs/:id
|   PATCH  /api/jobs/:id/status | featured | order | restore
|   POST   /api/jobs/:id/duplicate   (the copy starts as a draft)
|   POST   /api/jobs/:id/image       field "image"
|   DELETE /api/jobs/:id/image
|   DELETE /api/jobs/:id             archive (can be restored)
*/
const express = require('express');
const jobs = require('../controllers/jobs.controller');
const { requireAdmin } = require('../middleware/auth.middleware');
const { receiveJobImage } = require('../middleware/upload.middleware');

const router = express.Router();

router.get('/', jobs.listPublished);

router.get('/admin/all', requireAdmin, jobs.adminList);

router.get('/:id', jobs.getPublished);
router.post('/', requireAdmin, jobs.create);
router.put('/:id', requireAdmin, jobs.update);
router.patch('/:id/status', requireAdmin, jobs.setStatus);
router.patch('/:id/featured', requireAdmin, jobs.setFeatured);
router.patch('/:id/order', requireAdmin, jobs.setOrder);
router.patch('/:id/restore', requireAdmin, jobs.restore);
router.post('/:id/duplicate', requireAdmin, jobs.duplicate);
router.post('/:id/image', requireAdmin, receiveJobImage, jobs.saveImage);
router.delete('/:id/image', requireAdmin, jobs.clearImage);
router.delete('/:id', requireAdmin, jobs.archive);

module.exports = router;
