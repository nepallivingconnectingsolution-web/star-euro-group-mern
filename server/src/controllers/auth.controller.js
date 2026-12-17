/* ADMIN AUTHENTICATION — HTTP layer: sign in, forgot password, reset code, own account */
const config = require('../config/environment');
const auth = require('../services/auth.service');

const normalizeEmail = (value) => String(value || '').trim().toLowerCase();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clientKeyOf = (req) => String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  || req.ip || req.socket?.remoteAddress || 'unknown';

function validatePassword(password) {
  const value = String(password || '');
  if (value.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Z]/.test(value) || !/[a-z]/.test(value) || !/[0-9]/.test(value)) {
    return 'Password must include at least one uppercase letter, one lowercase letter, and one number.';
  }
  return '';
}

/* GET /login-status */
exports.loginStatus = async (req, res) => {
  try {
    const lock = await auth.getLoginLock(clientKeyOf(req));
    return res.json(lock);
  } catch (error) {
    console.error('GET /auth/login-status error:', error);
    return res.status(500).json({ error: 'Unable to check login status.' });
  }
};

/* POST /login */
exports.login = async (req, res) => {
  try {
    const key = clientKeyOf(req);
    const lock = await auth.getLoginLock(key);
    if (lock.locked) {
      return res.status(429).json({
        error: 'Too many incorrect login attempts. Login is disabled for 15 minutes.',
        locked: true,
        retryAfterSeconds: lock.retryAfterSeconds
      });
    }

    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const admin = await auth.login(email, password);
    if (!admin) {
      const state = await auth.recordFailedLogin(key);
      if (state.locked) {
        return res.status(429).json({
          error: 'Too many incorrect login attempts. Login is disabled for 15 minutes.',
          locked: true,
          retryAfterSeconds: state.retryAfterSeconds
        });
      }
      return res.status(401).json({
        error: `Invalid email or password. (${state.remainingAttempts} ${state.remainingAttempts === 1 ? 'attempt' : 'attempts'} remaining)`,
        remainingAttempts: state.remainingAttempts
      });
    }

    await auth.clearFailedLogins(key);

    if (!config.jwtSecret) {
      console.error('JWT_SECRET is missing from .env');
      return res.status(500).json({ error: 'Server authentication is not configured.' });
    }

    return res.json({
      token: auth.signAdminToken(admin),
      email: admin.email,
      role: admin.role
    });
  } catch (error) {
    console.error('POST /auth/login error:', error);
    return res.status(500).json({ error: 'Unable to sign in.' });
  }
};

/* POST /me */
exports.me = async (req, res) => {
  try {
    const admin = await auth.getAccount(req.admin.id);
    if (!admin) return res.status(401).json({ error: 'Account not found.' });
    return res.json(admin);
  } catch (error) {
    console.error('GET /auth/me error:', error);
    return res.status(500).json({ error: 'Unable to load the account.' });
  }
};

/* POST /change-password */
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required.' });
    }
    const pwError = validatePassword(newPassword);
    if (pwError) {
      return res.status(400).json({ error: pwError });
    }

    const check = await auth.verifyCurrentAdmin(req.admin.id, currentPassword);
    if (check.error) return res.status(check.status).json({ error: check.error });

    await auth.changePassword(check.admin.id, String(newPassword));
    const nextToken = auth.signAdminToken({ ...check.admin, tokenVersion: (check.admin.tokenVersion || 0) + 1 });
    return res.json({ message: 'Password changed successfully.', token: nextToken });
  } catch (error) {
    console.error('POST /auth/change-password error:', error);
    return res.status(500).json({ error: 'Unable to change password.' });
  }
};

/* POST /change-email: returns a new sign-in token for the new address */
exports.changeEmail = async (req, res) => {
  try {
    const { currentPassword } = req.body || {};
    const newEmail = normalizeEmail((req.body || {}).newEmail);

    if (!newEmail || !currentPassword) {
      return res.status(400).json({ error: 'New email and current password are required.' });
    }
    if (!EMAIL_PATTERN.test(newEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const check = await auth.verifyCurrentAdmin(req.admin.id, currentPassword);
    if (check.error) return res.status(check.status).json({ error: check.error });

    const result = await auth.changeEmail(check.admin.id, newEmail);
    if (result.taken) return res.status(400).json({ error: 'That email is already in use.' });

    return res.json({
      message: 'Email changed successfully.',
      email: newEmail,
      token: auth.signAdminToken({ ...check.admin, email: newEmail, tokenVersion: (check.admin.tokenVersion || 0) + 1 })
    });
  } catch (error) {
    console.error('POST /auth/change-email error:', error);
    return res.status(500).json({ error: 'Unable to change email.' });
  }
};
