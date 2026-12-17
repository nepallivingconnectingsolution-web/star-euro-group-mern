/*
|--------------------------------------------------------------------------
| ROUTES — every API endpoint, mounted under /api
|--------------------------------------------------------------------------
| Each feature has its own file in routes/ (endpoints only); the logic is
| in controllers/, services/ and middleware/.
*/
const express = require('express');
const config = require('../config/environment');

const jobs = require('./jobs.routes');
const applications = require('./applications.routes');
const contact = require('./contact.routes');
const auth = require('./auth.routes');
const locations = require('./locations.routes');
const content = require('./content.routes');
const media = require('./media.routes');
const languages = require('./languages.routes');
const events = require('./events.routes');
const live = require('../services/live.service');

const router = express.Router();

const SERVER_STARTED_AT = new Date().toISOString();

/* health check. The developer details are shown only when opened on localhost. */
router.get('/health', (req, res) => {
  const body = { status: 'ok', time: new Date().toISOString() };

  const host = req.hostname;
  if (config.nodeEnv !== 'production' && (host === 'localhost' || host === '127.0.0.1' || host === '::1')) {
    body.serverStartedAt = SERVER_STARTED_AT;
    body.pid = process.pid;
  }
  res.json(body);
});

/* every successful change is announced to open browsers (see services/live.service.js) */
router.use(live.trackChanges);
router.use('/events', events);

router.use('/jobs', jobs);
router.use('/applications', applications);
router.use('/contact', contact);
router.use('/auth', auth);
router.use('/locations', locations);
router.use('/languages', languages);
router.use('/content', content);
router.use('/media', media);

module.exports = router;
