/*
|--------------------------------------------------------------------------
| LOCATIONS — endpoints (mounted at /api/locations)
|--------------------------------------------------------------------------
| Public:
|   GET    /api/locations              (active locations only)
|   GET    /api/locations/:id          (one active location, full details)
| Admin:
|   GET    /api/locations/admin/all    (every location, active or not)
|   POST   /api/locations              (create)
|   PUT    /api/locations/:id          (update)
|   PATCH  /api/locations/:id/status   (toggle active/inactive)
|   DELETE /api/locations/:id          (permanently remove)
*/
const express = require('express');
const locations = require('../controllers/locations.controller');
const { requireAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', locations.listActive);

router.get('/admin/all', requireAdmin, locations.listAll);

router.get('/:id', locations.getActive);
router.post('/', requireAdmin, locations.create);
router.put('/:id', requireAdmin, locations.update);
router.patch('/:id/status', requireAdmin, locations.setStatus);
router.delete('/:id', requireAdmin, locations.remove);

module.exports = router;
