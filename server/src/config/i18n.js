/*
 * Built-in website translations (server/src/data/i18n). The API uses them for
 * admin > Languages and /api/languages/... They are only read on the server:
 * the browser receives the translated text through the API.
 * Set I18N_DIR to use another copy of these files.
 */
const path = require('path');

module.exports = process.env.I18N_DIR
  ? path.resolve(process.env.I18N_DIR)
  : path.resolve(__dirname, '..', 'data', 'i18n');
