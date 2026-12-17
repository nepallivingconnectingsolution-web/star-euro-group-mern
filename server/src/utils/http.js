/*
 * handle(message, action): runs an async route handler, logs any error and
 * answers 500 with a clear message instead of leaving the request hanging.
 */
const handle = (message, action) => async (req, res, next) => {
  try {
    await action(req, res, next);
  } catch (error) {
    console.error(`[API] ${req.method} ${req.originalUrl}:`, error);
    if (!res.headersSent) res.status(500).json({ error: message });
  }
};

module.exports = { handle };
