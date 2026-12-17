/*
|--------------------------------------------------------------------------
| MONGODB CONNECTION
|--------------------------------------------------------------------------
| MONGODB_URI  from MongoDB Atlas (Connect > Drivers), or a local MongoDB:
|              mongodb://127.0.0.1:27017/star-euro
| Everything is stored there, the uploaded files too (services/files.service.js),
| so a deploy or restart of the server cannot erase anything.
*/
const mongoose = require('mongoose');
const config = require('./environment');

const DEFAULT_DATABASE = 'star-euro'; /* used when the address names no database */

async function connect() {
  const uri = config.mongoUri;

  if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
    throw new Error('MONGODB_URI is missing. Put your MongoDB address in server/.env (or in the hosting panel).');
  }
  if (/<[^>]*>/.test(uri)) {
    throw new Error('MONGODB_URI still contains <...>. Replace <db_password> with the real password of the database user.');
  }

  const hasDatabase = /^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);

  await mongoose.connect(uri, {
    ...(hasDatabase ? {} : { dbName: DEFAULT_DATABASE }),
    serverSelectionTimeoutMS: 15000
  });

  console.log(`[DB] MongoDB connected: database "${mongoose.connection.name}"`);
}

/* a short explanation for the usual connection problems */
function explain(error) {
  const text = String((error && error.message) || error);
  if (/bad auth|authentication failed/i.test(text)) return 'The user name or password in MONGODB_URI is wrong (special characters in the password must be URL-encoded: @ is %40, # is %23).';
  if (/whitelist|ECONNREFUSED|ENOTFOUND|ETIMEDOUT|Server selection timed out|querySrv/i.test(text)) return 'MongoDB cannot be reached. Atlas: Network Access > Add IP Address > 0.0.0.0/0, and check that the cluster is not paused. Local: is MongoDB running?';
  return '';
}

/* messages while the server runs */
function watch() {
  mongoose.connection.on('disconnected', () => console.warn('[DB] MongoDB connection lost - reconnecting ...'));
  mongoose.connection.on('reconnected', () => console.log('[DB] MongoDB connected again.'));
}

module.exports = { connect, watch, explain };
