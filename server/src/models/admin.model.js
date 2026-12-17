/*
 * Admin accounts and their password-reset codes.
 *   admin_users            admin accounts
 *   password_reset_codes   6-digit codes sent by e-mail (stored as hashes)
 */
const { defineModel, text, unique, stamps, now } = require('./base');

const AdminUser = defineModel('AdminUser', 'admin_users', {
  id: { type: Number, required: true },
  name: text,
  email: { type: String, required: true },
  passwordHash: text,
  role: { type: String, default: 'admin' },
  active: { type: Number, default: 1 },
  status: { type: String, default: 'active' },
  tokenVersion: { type: Number, default: 0 },
  lastLoginAt: text,
  ...stamps
}, [[{ id: 1 }, unique], [{ email: 1 }, unique]]);

const LoginAttempt = defineModel('LoginAttempt', 'login_attempts', {
  key: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  lockedUntil: { type: Number, default: 0 },
  updatedAt: { type: Number, default: () => Date.now() }
}, [[{ key: 1 }, unique]]);

module.exports = { AdminUser, LoginAttempt };
