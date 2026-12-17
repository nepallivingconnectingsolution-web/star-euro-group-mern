/* Last steps of the request pipeline: unknown addresses and unexpected errors. */

/* any address that no route answered */
function notFound(req, res) {
  res.status(404).json({ success: false, error: 'Not found' });
}

/* any error that a route passed on with next(error) */
function errorHandler(error, req, res, next) {
  console.error(`[API] ${req.method} ${req.originalUrl}:`, error.message);
  if (res.headersSent) return next(error);
  return res.status(error.status || 500).json({
    success: false,
    error: error.status ? error.message : 'Something went wrong.'
  });
}

module.exports = { notFound, errorHandler };
