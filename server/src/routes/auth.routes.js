/* ADMIN AUTHENTICATION — endpoints (mounted at /api/auth) */
const express = require('express');
const auth = require('../controllers/auth.controller');
const { requireAdmin } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/login-status', auth.loginStatus);
router.post('/login', auth.login);

router.get('/me', requireAdmin, auth.me);
router.post('/change-password', requireAdmin, auth.changePassword);
router.post('/change-email', requireAdmin, auth.changeEmail);

module.exports = router;
