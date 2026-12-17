/*
|--------------------------------------------------------------------------
| APPLICATIONS — endpoints (mounted at /api/applications)
|--------------------------------------------------------------------------
| Public:
|   POST   /api/applications                       application form + files
| Admin:
|   GET    /api/applications                       list
|   GET    /api/applications/:id
|   GET    /api/applications/:id/file/:type        view a document
|   GET    /api/applications/:id/download/:type    download a document
|   PUT    /api/applications/:id/status | notes | interview | rejection | rating
|   DELETE /api/applications/:id                   (the documents are kept)
*/
const express = require('express');
const apps = require('../controllers/applications.controller');
const { requireAdmin } = require('../middleware/auth.middleware');
const { applicationUpload } = require('../middleware/upload.middleware');
const { publicFormLimiter } = require('../middleware/security.middleware');

const router = express.Router();

router.post('/', publicFormLimiter, applicationUpload, apps.submit);

router.get('/', requireAdmin, apps.list);
router.get('/:id', requireAdmin, apps.getOne);
router.get('/:id/file/:type', requireAdmin, apps.sendDocument('inline'));
router.get('/:id/download/:type', requireAdmin, apps.sendDocument('attachment'));
router.put('/:id/status', requireAdmin, apps.setStatus);
router.put('/:id/notes', requireAdmin, apps.setNotes);
router.put('/:id/interview', requireAdmin, apps.setInterview);
router.put('/:id/rejection', requireAdmin, apps.setRejection);
router.put('/:id/rating', requireAdmin, apps.setRating);
router.delete('/:id', requireAdmin, apps.remove);

router.use(apps.uploadError);

module.exports = router;
