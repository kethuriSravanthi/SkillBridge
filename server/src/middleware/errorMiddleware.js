// Runs when no route matched the requested URL and HTTP method.
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// Central error handler. Express recognises it as an error handler because
// it takes four parameters: (err, req, res, next).
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  // Only show the real error message for expected errors; hide internal details otherwise.
  const message = err.statusCode ? err.message : 'Internal server error';

  console.error(err);

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors ? { errors: err.errors } : {}),
  });
};

export { notFoundHandler, errorHandler };
