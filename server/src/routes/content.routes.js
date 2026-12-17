/*
|--------------------------------------------------------------------------
| WEBSITE CMS — endpoints (mounted at /api/content)
|--------------------------------------------------------------------------
| Public:
|   GET    /api/content/public-settings           global settings (?country=)
|   GET    /api/content/public/:page              page content (?country=)
| Admin:
|   GET    /api/content                           every page
|   GET    /api/content/settings                  settings (?country=)
|   PUT    /api/content/settings                  save settings
|   DELETE /api/content/settings/:key
|   GET    /api/content/defaults                  starting texts of the pages
|   GET    /api/content/:page                     one page
|   PUT    /api/content/:page                     save one page
|   DELETE /api/content/:page                     remove editable page content
|
| The public "/public/..." routes must stay before "/:page".
*/
const express = require('express');
const content = require('../controllers/content.controller');
const { requireAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/public-settings', content.publicSettings);
router.get('/public/:page', content.publicPage);

router.get('/', requireAdmin, content.list);
router.get('/settings', requireAdmin, content.settings);
router.put('/settings', requireAdmin, content.saveSettings);
router.delete('/settings/:key', requireAdmin, content.deleteSetting);
router.get('/defaults', requireAdmin, content.defaults);
router.get('/:page', requireAdmin, content.getPage);
router.put('/:page', requireAdmin, content.savePage);
router.delete('/:page', requireAdmin, content.deletePage);

module.exports = router;
