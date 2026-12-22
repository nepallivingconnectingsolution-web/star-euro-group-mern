/*
|--------------------------------------------------------------------------
| EXPRESS APPLICATION
|--------------------------------------------------------------------------
| Request lifecycle:  routes -> middleware -> controllers -> services -> models -> MongoDB
| This file only configures Express; server.js starts it.
*/
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const config = require('./config/environment');
const routes = require('./routes');
const files = require('./services/files.service');
const { sanitizeInput } = require('./middleware/security.middleware');
const { notFound, errorHandler } = require('./middleware/error.middleware');

const app = express();

app.set('trust proxy', 1);
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  /* only the website's own files, the APIs it uses, the maps and the photos may load;
     inline scripts are not allowed (the theme script lives in its own file) */
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'default-src': ["'self'"],
      'script-src': ["'self'", "'sha256-4oJl8q5BK0Fz/LEGdgzWA8L4kDO/94hYPVvuGUMe8sQ='"],
      'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
      'img-src': ["'self'", 'data:', 'blob:', 'https:'],
      'media-src': ["'self'", 'blob:', 'https:'],
      'connect-src': ["'self'", 'https:'],
      'frame-src': ["'self'", 'https:'],
      'object-src': ["'none'"],
      'frame-ancestors': ["'self'"]
    }
  }
}));
/* development: any origin. production: only the origins listed in CORS_ORIGIN (none if it is not set,
   because the website and the admin panel are served by this same server) */
const openCors = config.corsOrigin === '*' && config.nodeEnv !== 'production';
app.use(cors({
  origin: openCors
    ? '*'
    : (config.corsOrigin === '*' ? false : config.corsOrigin.split(',').map((s) => s.trim()))
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(sanitizeInput);

/* uploaded pictures and files (public folders only, see services/files.service.js) */
app.use('/uploads', files.serve);

app.use('/api', routes);

/* production: the built React website and admin panel */
const hasClient = fs.existsSync(path.join(config.clientDist, 'index.html'));
if (hasClient) {
  /* the admin panel is its own app (../admin), served at the admin path before the website */
  const adminRoot = config.adminPath.replace(/\/+$/, '') || '/admin';
  if (fs.existsSync(path.join(config.adminDist, 'index.html'))) {
    app.use(adminRoot, (req, res, next) => {
      if (req.method === 'GET' && req.path.length > 1 && req.path.endsWith('/')) {
        const query = req.url.slice(req.path.length);
        return res.redirect(301, `${adminRoot}${req.path.replace(/\/+$/, '')}${query}`);
      }
      return next();
    });
    app.use(adminRoot, express.static(config.adminDist, { index: 'index.html', maxAge: '1h' }));
    app.get(`${adminRoot}/*`, (req, res) => res.sendFile(path.join(config.adminDist, 'index.html')));
  }
  app.use(express.static(config.clientDist, { index: false, maxAge: '1h' }));
  app.get(/^\/(?!api\/|uploads\/).*/, (req, res) => {
    res.sendFile(path.join(config.clientDist, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.json({ name: 'STAR GROUP API', status: 'ok', health: '/api/health' });
  });
}

app.use(notFound);
app.use(errorHandler);

module.exports = app;
