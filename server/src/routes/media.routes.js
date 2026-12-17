/*
|--------------------------------------------------------------------------
| MEDIA LIBRARY — endpoints (mounted at /api/media)
|--------------------------------------------------------------------------
|   GET    /api/media            all files
|   POST   /api/media/upload     one or more files (field "files")
|   DELETE /api/media/:filename
*/
const express = require('express');
const media = require('../controllers/media.controller');
const { requireAdmin } = require('../middleware/auth.middleware');
const { mediaUpload } = require('../middleware/upload.middleware');

const router = express.Router();

router.get('/', requireAdmin, media.list);
router.post('/upload', requireAdmin, mediaUpload.array('files', 100), media.upload);
router.delete('/:filename', requireAdmin, media.remove);

router.use(media.uploadError);

module.exports = router;
