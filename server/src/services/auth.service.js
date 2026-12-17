/*
|--------------------------------------------------------------------------
| ADMIN AUTHENTICATION — business logic
|--------------------------------------------------------------------------
| Admin login, password hashing, the 6-digit reset code sent by e-mail and
| the admin's own account settings.
*/
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const config = require('../config/environment');
const { AdminUser, LoginAttempt, now } = require('../models');
const { nextId } = require('./counter.service');

const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

/* ---------------------------- passwords ---------------------------- */

function hashPassword(password) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, (error, derivedKey) => {
      if (error) return reject(error);
      resolve(`${salt}:${derivedKey.toString('hex')}`);
    });
  });
}

function verifyPassword(password, storedHash) {
  return new Promise((resolve, reject) => {
    try {
      const [salt, key] = String(storedHash).split(':');
      if (!salt || !key) return resolve(false);

      crypto.scrypt(password, salt, 64, (error, derivedKey) => {
        if (error) return reject(error);

        const storedKey = Buffer.from(key, 'hex');
        if (storedKey.length !== derivedKey.length) return resolve(false);
        return resolve(crypto.timingSafeEqual(storedKey, derivedKey));
      });
    } catch (error) {
      reject(error);
    }
  });
}

/* ---------------------------- tokens ---------------------------- */

function signAdminToken(admin) {
  return jwt.sign(
    { id: admin.id, email: admin.email, role: admin.role, v: admin.tokenVersion || 0 },
    config.jwtSecret,
    { expiresIn: '12h' }
  );
}

/* ---------------------------- first admin ---------------------------- */

/*
 * Uses ADMIN_EMAIL and ADMIN_PASSWORD from .env.
 * Admin already exists: nothing is touched, so email and password changes
 * made in the admin panel survive restarts. Recovery: set
 * ADMIN_PASSWORD_SYNC=true with ADMIN_EMAIL/ADMIN_PASSWORD, restart, then remove the flag.
 */
async function ensureAdminUser() {
  const anyAdmin = await AdminUser.exists({});

  if (anyAdmin) {
    if (config.adminPasswordSync && config.adminEmail && config.adminPassword) {
      const target = await AdminUser.findOne({ email: config.adminEmail }).lean();

      if (target) {
        await AdminUser.updateOne(
          { id: target.id },
          { $set: { passwordHash: await hashPassword(config.adminPassword), active: 1, updatedAt: now() } }
        );
        console.log(`Admin password reset from .env for ${config.adminEmail}`);
      } else {
        console.warn('ADMIN_PASSWORD_SYNC: no admin with ADMIN_EMAIL found.');
      }
    }
    return;
  }

  /* First run only: create the initial admin from .env */
  if (!config.adminEmail || !config.adminPassword) {
    console.warn('ADMIN_EMAIL or ADMIN_PASSWORD is missing from .env');
    return;
  }

  await AdminUser.create({
    id: await nextId('admin_users'),
    email: config.adminEmail,
    passwordHash: await hashPassword(config.adminPassword)
  });
  console.log(`Initial admin account created for ${config.adminEmail}`);
}

/* ---------------------------- sign in ---------------------------- */

async function getLoginLock(key) {
  const row = await LoginAttempt.findOne({ key }).lean();
  if (!row || !row.lockedUntil) return { locked: false, retryAfterSeconds: 0 };
  const remainingMs = row.lockedUntil - Date.now();
  if (remainingMs <= 0) {
    await LoginAttempt.deleteOne({ key });
    return { locked: false, retryAfterSeconds: 0 };
  }
  return { locked: true, retryAfterSeconds: Math.ceil(remainingMs / 1000) };
}

async function recordFailedLogin(key) {
  const nowMs = Date.now();
  const existing = await LoginAttempt.findOne({ key }).lean();
  const baseAttempts = existing && (!existing.lockedUntil || existing.lockedUntil <= nowMs)
    ? (existing.attempts || 0)
    : 0;
  const attempts = baseAttempts + 1;
  const locked = attempts >= MAX_LOGIN_ATTEMPTS;
  const lockedUntil = locked ? nowMs + LOGIN_LOCKOUT_MS : 0;

  await LoginAttempt.updateOne(
    { key },
    { $set: { attempts, lockedUntil, updatedAt: nowMs } },
    { upsert: true }
  );

  return {
    locked,
    attempts,
    remainingAttempts: Math.max(0, MAX_LOGIN_ATTEMPTS - attempts),
    retryAfterSeconds: locked ? Math.ceil(LOGIN_LOCKOUT_MS / 1000) : 0
  };
}

async function clearFailedLogins(key) {
  await LoginAttempt.deleteOne({ key });
}

/* the administrator whose e-mail and password are right, or null */
async function login(email, password) {
  const admin = await AdminUser.findOne({ email, active: 1 }).lean();
  if (!admin) return null;

  const valid = await verifyPassword(password, admin.passwordHash);
  return valid ? admin : null;
}

/* the public part of a signed-in admin's account */
const getAccount = (adminId) => AdminUser.findOne({ id: adminId }, { _id: 0, email: 1, role: 1 }).lean();

async function changePassword(adminId, newPassword) {
  await AdminUser.updateOne(
    { id: adminId },
    { $set: { passwordHash: await hashPassword(newPassword), updatedAt: now() }, $inc: { tokenVersion: 1 } }
  );
}

/* { taken: true } when another account already uses that e-mail */
async function changeEmail(adminId, newEmail) {
  if (await AdminUser.exists({ email: newEmail, id: { $ne: adminId } })) return { taken: true };
  await AdminUser.updateOne(
    { id: adminId },
    { $set: { email: newEmail, updatedAt: now() }, $inc: { tokenVersion: 1 } }
  );
  return { taken: false };
}

/* ---------------------------- own account ---------------------------- */

/* the signed-in admin, after the current password was checked; null otherwise */
async function verifyCurrentAdmin(adminId, currentPassword) {
  const admin = await AdminUser.findOne({ id: adminId, active: 1 }).lean();
  if (!admin) return { error: 'Account not found.', status: 401 };

  const ok = await verifyPassword(String(currentPassword || ''), admin.passwordHash);
  if (!ok) return { error: 'Current password is incorrect.', status: 400 };

  return { admin };
}

module.exports = {
  hashPassword, verifyPassword, ensureAdminUser, login, signAdminToken, getAccount,
  getLoginLock, recordFailedLogin, clearFailedLogins,
  changePassword, changeEmail, verifyCurrentAdmin
};
