/*
|--------------------------------------------------------------------------
| ENVIRONMENT
|--------------------------------------------------------------------------
| Every setting the server reads, in one place. Values come from
| server/.env (local) or from the hosting panel (live). See .env.example.
*/
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const env = process.env;

module.exports = {
  nodeEnv: env.NODE_ENV || 'development',
  port: Number(env.PORT || 9000),
  host: env.HOST || undefined,

  mongoUri: String(env.MONGODB_URI || '').trim(),

  jwtSecret: env.JWT_SECRET,
  adminEmail: String(env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: String(env.ADMIN_PASSWORD || ''),
  adminPasswordSync: String(env.ADMIN_PASSWORD_SYNC || '').toLowerCase() === 'true',

  /* the secret web address of the admin panel, e.g. /manage-7f3a */
  adminPath: env.ADMIN_PATH || '/admin',

  corsOrigin: env.CORS_ORIGIN || '*',

  mailTo: env.MAIL_TO,
  mailFrom: env.MAIL_FROM,
  smtp: {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    user: env.SMTP_USER,
    password: env.SMTP_PASSWORD || env.SMTP_PASS
  },
  brevoApiKey: env.BREVO_API_KEY,
  resendApiKey: env.RESEND_API_KEY,

  /* production: the server also serves the built website (client/dist) and admin panel (admin/dist) */
  clientDist: path.resolve(__dirname, '..', '..', '..', 'client', 'dist'),
  adminDist: path.resolve(__dirname, '..', '..', '..', 'admin', 'dist')
};
