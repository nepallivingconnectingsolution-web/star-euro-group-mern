/* LIVE UPDATES — endpoint (mounted at /api/events) */
const express = require('express');
const live = require('../services/live.service');

const router = express.Router();

router.get('/', live.subscribe);

module.exports = router;
