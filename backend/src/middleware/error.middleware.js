/**
 * Handles requests to undefined API routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Central Express error-handling middleware translating Mongoose/API errors cleanly.
 */
export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    const details = Object.values(err.errors || {}).map((item) => item.message);
    message = details.join(' ') || message;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier for "${err.path}".`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || err.keyValue || {});
    message = fields.length
      ? `Duplicate value for unique field(s): ${fields.join(', ')}.`
      : 'Duplicate record violates a unique constraint.';
  }

  const response = {
    success: false,
    message,
  };

  if (process.env.NODE_ENV !== 'production' && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}
