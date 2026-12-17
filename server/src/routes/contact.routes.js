/* CONTACT ENQUIRIES — endpoints (mounted at /api/contact) */
const express = require('express');
const contact = require('../controllers/contact.controller');
const { requireAdmin } = require('../middleware/auth.middleware');
const { publicFormLimiter } = require('../middleware/security.middleware');

const router = express.Router();

router.post('/', publicFormLimiter, contact.create);

router.get('/', requireAdmin, contact.list);
router.get('/:id', requireAdmin, contact.getOne);
router.patch('/:id/status', requireAdmin, contact.setStatus);
router.post('/:id/reply', requireAdmin, contact.reply);
router.delete('/:id', requireAdmin, contact.remove);

module.exports = router;
