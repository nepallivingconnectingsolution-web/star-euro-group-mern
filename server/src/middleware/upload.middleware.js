/*
|--------------------------------------------------------------------------
| UPLOADS — multer setup for the files the admin and the website send
|--------------------------------------------------------------------------
| Files go straight into the file storage (services/files.service.js).
*/
const path = require('path');
const crypto = require('crypto');
const multer = require('multer'); 

const files = require('../services/files.service');
const mediaService = require('../services/media.service');
const {
  APPLICATION_DOCUMENTS, APPLICATION_MAX_MB, APPLICATION_ALLOWED_EXTENSIONS, MEDIA_MAX_MB, MEDIA_ALLOWED_EXTENSIONS, JOB_IMAGE_MAX_MB
} = require('../constants');

/* ---------------------------- job picture ---------------------------- */

const JOB_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const JOB_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const jobImage = multer({
  storage: files.multerStorage((req, file) => (
    `jobs/${Date.now()}-${crypto.randomBytes(8).toString('hex')}${path.extname(file.originalname).toLowerCase()}`
  )),
  limits: { fileSize: JOB_IMAGE_MAX_MB * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!JOB_IMAGE_TYPES.has(file.mimetype)) return callback(new Error('Only JPG, PNG and WEBP images are allowed.'));
    if (!JOB_IMAGE_EXTENSIONS.has(path.extname(file.originalname).toLowerCase())) return callback(new Error('Invalid image file extension.'));
    return callback(null, true);
  }
}).single('image');

/* answers upload errors for the job picture */
function receiveJobImage(req, res, next) {
  jobImage(req, res, (error) => {
    if (!error) return next();
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return res.status(400).json({
      error: tooLarge ? `Image is too large. Maximum size is ${JOB_IMAGE_MAX_MB} MB.` : error.message || 'Unable to upload image.'
    });
  });
}

/* ---------------------------- application documents ---------------------------- */

const applicationUpload = multer({
  storage: files.multerStorage((req, file) => {
    const safeName = String(file.originalname || 'file').replace(/[^a-zA-Z0-9.\-_]/g, '_');
    return `${APPLICATION_DOCUMENTS[file.fieldname].folder}/${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeName}`;
  }),
  limits: { fileSize: APPLICATION_MAX_MB * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (APPLICATION_ALLOWED_EXTENSIONS.has(extension)) return callback(null, true);
    return callback(new Error(`File type ${extension || 'unknown'} is not allowed.`));
  }
}).fields(Object.keys(APPLICATION_DOCUMENTS).map((name) => ({ name, maxCount: 1 })));

/* ---------------------------- media library ---------------------------- */

const mediaUpload = multer({
  storage: files.multerStorage((req, file) => mediaService.uniquePath(file.originalname)),
  limits: { fileSize: MEDIA_MAX_MB * 1024 * 1024, files: 100 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (MEDIA_ALLOWED_EXTENSIONS.has(extension)) return callback(null, true);
    return callback(new Error(`File type ${extension || 'unknown'} is not allowed.`));
  }
});

module.exports = { receiveJobImage, applicationUpload, mediaUpload };
