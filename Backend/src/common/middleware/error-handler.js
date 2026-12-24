const { ZodError } = require("zod");
const { AppError, isAppError } = require("../errors/app-error");
const { errorResponse } = require("../http/response");

const notFoundHandler = (_req, res) => {
  res.status(404).json(errorResponse("NOT_FOUND", "Resource not found"));
};

const errorHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json(
      errorResponse(
        "VALIDATION_ERROR",
        "Request validation failed",
        error.issues.map((issue) => ({ path: issue.path, message: issue.message, code: issue.code })),
      ),
    );
    return;
  }

  if (isAppError(error)) {
    res.status(error.statusCode).json(errorResponse(error.code, error.message, error.details));
    return;
  }

  const internalError = new AppError(500, "INTERNAL_ERROR", "An unexpected error occurred", [], false);
  res.status(internalError.statusCode).json(errorResponse(internalError.code, internalError.message));
};

module.exports = { notFoundHandler, errorHandler };
