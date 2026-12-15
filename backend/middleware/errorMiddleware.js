/**
 * Error Handling Middleware
 * Centralized error handler and 404 not found handler for Express.
 */

/**
 * 404 Route Not Found Middleware
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Cannot find ${req.method} ${req.originalUrl} on this server.`,
  });
};

/**
 * Centralized Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
  // Determine appropriate HTTP status code (default to 500 if still 200)
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  console.error(`[Server Error] [${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  console.error(err.stack || err);

  // Return clean, safe error message to client without exposing server internals in production
  res.status(statusCode).json({
    success: false,
    message: err.message || 'An unexpected internal server error occurred.',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};

