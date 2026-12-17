/*
 * requireAdmin: only a signed-in administrator passes.
 * The token comes from the header "Authorization: Bearer <token>".
 * Also checks tokenVersion so password/email changes invalidate old tokens.
 */
const jwt = require('jsonwebtoken');
const config = require('../config/environment');
const { AdminUser } = require('../models');

async function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing authorization token' });
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    if (payload.role !== 'admin') throw new Error('not admin');
    const admin = await AdminUser.findOne({ id: payload.id, active: 1 }, { _id: 0, tokenVersion: 1 }).lean();
    if (!admin || (payload.v ?? 0) !== (admin.tokenVersion || 0)) {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }
    req.admin = payload;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = { requireAdmin };
