/*
|--------------------------------------------------------------------------
| LANGUAGES — endpoints (mounted at /api/languages)
|--------------------------------------------------------------------------
| Public:
|   GET    /api/languages                      active languages + version stamp
|   GET    /api/languages/:code/translations   merged dictionary for one language
|   POST   /api/languages/translate            translate a list of texts
|
| Admin:
|   GET    /api/languages/admin/all
|   POST   /api/languages                      add a language
|   PUT    /api/languages/:code                rename / RTL / enable / order
|   PATCH  /api/languages/:code/default        make default
|   DELETE /api/languages/:code                remove a language
|   GET    /api/languages/admin/:code/strings  every text + its translation
|   PUT    /api/languages/admin/:code/strings  save translations
|   DELETE /api/languages/admin/:code/strings/:key
*/
const express = require('express');
const languages = require('../controllers/languages.controller');
const { requireAdmin } = require('../middleware/auth.middleware');
const { translateLimiter } = require('../middleware/security.middleware');

const router = express.Router();

router.get('/', languages.listActive);
router.post('/translate', translateLimiter, languages.translate);
router.get('/:code/translations', languages.dictionary);

router.get('/admin/all', requireAdmin, languages.listAll);
router.get('/admin/:code/strings', requireAdmin, languages.strings);
router.put('/admin/:code/strings', requireAdmin, languages.saveStrings);
router.delete('/admin/:code/strings/:key', requireAdmin, languages.removeString);

router.post('/', requireAdmin, languages.add);
router.put('/:code', requireAdmin, languages.update);
router.patch('/:code/default', requireAdmin, languages.setDefault);
router.delete('/:code', requireAdmin, languages.remove);

module.exports = router;
