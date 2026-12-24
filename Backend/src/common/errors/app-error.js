class AppError extends Error {
  constructor(statusCode, code, message, details = [], expose = true) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.expose = expose;
  }
}

const isAppError = (error) => error instanceof AppError;

module.exports = { AppError, isAppError };
