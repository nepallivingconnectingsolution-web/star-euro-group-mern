/*
|--------------------------------------------------------------------------
| SERVER START
|--------------------------------------------------------------------------
| 1. connect to MongoDB            2. prepare the database (starter content, indexes)
| 3. make sure an admin exists     4. start listening            5. background translations
*/
const config = require('./config/environment');
const db = require('./config/database');
const setup = require('./services/setup.service');
const auth = require('./services/auth.service');
const languages = require('./services/languages.service');
const app = require('./app');

async function start() {
  if (config.nodeEnv === 'production') {
    if (!config.jwtSecret || String(config.jwtSecret).length < 16) {
      console.error('############################################################');
      console.error('# JWT_SECRET is missing or too short (min 16 chars) for production.');
      console.error('############################################################');
      process.exit(1);
    }
    if (config.corsOrigin === '*' || !config.corsOrigin) {
      console.warn('[security] CORS_ORIGIN is not set, so other websites cannot call the API. Set it only if another site needs to.');
    }
    if (config.adminPasswordSync) {
      console.warn('[security] ADMIN_PASSWORD_SYNC is "true": the admin password is reset from .env on every start. Set it to "false" now.');
    }
  }

  try {
    await db.connect();
    db.watch();
    await setup();
    await auth.ensureAdminUser();
  } catch (error) {
    console.error('');
    console.error('############################################################');
    console.error('# The server could not start:');
    console.error('# ' + error.message);
    if (db.explain(error)) console.error('# ' + db.explain(error));
    console.error('############################################################');
    process.exit(1);
  }

  const server = app.listen(config.port, config.host, () => {
    console.log(`[server]  API     : http://localhost:${config.port}/api/health`);
  });

  /* if the port is already used, an OLD copy of the server is probably still running */
  server.on('error', (error) => {
    if (error && error.code === 'EADDRINUSE') {
      console.error('');
      console.error('############################################################');
      console.error(`# Port ${config.port} is ALREADY IN USE.`);
      console.error('# An old copy of the server is still running, so the new');
      console.error('# code is NOT being served.');
      console.error('#');
      console.error('# Windows : netstat -ano | findstr :' + config.port);
      console.error('#           taskkill /PID <number> /F');
      console.error('# Mac/Linux: lsof -i :' + config.port + '   then   kill <PID>');
      console.error('# Or start on another port:  PORT=4001 npm start');
      console.error('############################################################');
      console.error('');
      process.exit(1);
    }
    throw error;
  });

  languages.startPrewarm();
}

['SIGTERM', 'SIGINT'].forEach((signal) => process.on(signal, () => process.exit(0)));

start();
