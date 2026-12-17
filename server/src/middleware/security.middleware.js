/*
|--------------------------------------------------------------------------
| SECURITY MIDDLEWARE — input sanitization & endpoint rate limiters
|--------------------------------------------------------------------------
*/
const { rateLimit } = require('express-rate-limit');

function stripDangerousKeys(value) {
  if (Array.isArray(value)) {
    value.forEach(stripDangerousKeys);
    return value;
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        delete value[key];
      } else {
        stripDangerousKeys(value[key]);
      }
    }
  }
  return value;
}

/* removes MongoDB operator keys ($where, $gt, etc.) from body, query and params */
function sanitizeInput(req, res, next) {
  if (req.body && typeof req.body === 'object') stripDangerousKeys(req.body);
  if (req.query && typeof req.query === 'object') stripDangerousKeys(req.query);
  if (req.params && typeof req.params === 'object') stripDangerousKeys(req.params);
  next();
}

const makeLimiter = (windowMs, max, message) => rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: message }
});

/* public contact & job application forms: 20 submissions per 15 min per IP */
const publicFormLimiter = makeLimiter(
  15 * 60 * 1000,
  20,
  'Too many submissions from this IP. Please wait 15 minutes before trying again.'
);

/* machine translation endpoint: 60 requests per minute per IP */
const translateLimiter = makeLimiter(
  60 * 1000,
  60,
  'Too many translation requests. Please slow down.'
);

module.exports = {
  sanitizeInput,
  publicFormLimiter,
  translateLimiter
};
