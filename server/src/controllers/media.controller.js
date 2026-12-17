/* MEDIA LIBRARY — HTTP layer */
const path = require('path');

const media = require('../services/media.service');
const { MEDIA_MAX_MB } = require('../constants');

exports.list = async (req, res) => {
  try {
    res.json({ success: true, files: await media.list() });
  } catch (error) {
    console.error('[MEDIA] Failed to load library:', error);
    res.status(500).json({ success: false, message: 'Failed to load media library.' });
  }
};

exports.upload = (req, res) => {
  if (!req.files || !req.files.length) {
    return res.status(400).json({ success: false, message: 'Please select at least one file.' });
  }
  return res.status(201).json({
    success: true,
    message: `${req.files.length} file(s) uploaded successfully.`,
    files: req.files.map((file) => ({
      originalName: file.originalname,
      name: file.filename,
      url: media.urlOf(file.filename),
      size: file.size,
      extension: path.extname(file.filename).toLowerCase()
    }))
  });
};

exports.remove = async (req, res) => {
  try {
    const removed = await media.remove(req.params.filename);
    if (!removed) return res.status(404).json({ success: false, message: 'File not found.' });
    return res.json({ success: true, message: 'File deleted successfully.' });
  } catch (error) {
    console.error('[MEDIA] Delete failed:', error);
    return res.status(500).json({ success: false, message: 'Failed to delete file.' });
  }
};

/* upload errors of the media library */
exports.uploadError = (error, req, res, next) => {
  if (!error) return next();
  const messages = {
    LIMIT_FILE_SIZE: `File is too large. Maximum size is ${MEDIA_MAX_MB} MB.`,
    LIMIT_FILE_COUNT: 'You can upload a maximum of 100 files at once.'
  };
  console.error('[MEDIA] Upload failed:', error.message);
  return res.status(400).json({ success: false, message: messages[error.code] || error.message });
};
