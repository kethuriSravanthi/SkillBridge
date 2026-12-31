// A custom error class for expected problems (e.g. 400 validation, 401 unauthorised, 409 duplicate).
// Our central error handler checks err.statusCode to decide what HTTP status to send.
class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export default AppError;
