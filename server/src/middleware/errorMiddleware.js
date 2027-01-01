// Runs when no route matched the requested URL and HTTP method.
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// Map known error types to HTTP status codes; anything unknown becomes 500.
const getStatusCode = (err) => {
  if (err.type === 'entity.parse.failed') return 400; // Express JSON parser
  if (err.statusCode) return err.statusCode; // AppError
  if (err.name === 'ValidationError') return 400; // Mongoose schema validation
  if (err.code === 11000) return 409; // MongoDB duplicate key (e.g. duplicate email)
  return 500;
};

// Central error handler. Express recognises it as an error handler because
// it takes four parameters: (err, req, res, next).
const errorHandler = (err, req, res, next) => {
  const statusCode = getStatusCode(err);

  let message = err.type === 'entity.parse.failed'
    ? 'Malformed JSON request body'
    : statusCode === 500 ? 'Internal server error' : err.message;
  if (err.code === 11000) {
    message = 'A record with this email or unique value already exists';
  }

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(Array.isArray(err.errors) ? { errors: err.errors } : {}),
  });
};

export { notFoundHandler, errorHandler };
