const { ZodError } = require("zod");
const { AppError, isAppError } = require("../errors/app-error");
const { httpLogger } = require("../logger/http");
const { errorResponse } = require("../http/response");

const notFoundHandler = (_req, res) => {
  res.status(404).json(errorResponse("NOT_FOUND", "Resource not found"));
};

const BODY_PARSER_ERRORS = {
  400: ["VALIDATION_ERROR", "Request body is malformed"],
  413: ["FILE_TOO_LARGE", "Request body is too large"],
  415: ["UNSUPPORTED_MEDIA", "Request body encoding is not supported"],
};

// express.json()/urlencoded() errors carry a string `type` and a 4xx status.
const getBodyParserError = (error) =>
  typeof error?.type === "string" ? BODY_PARSER_ERRORS[error.status] : undefined;

// The message is left out, because database errors quote user data such as emails.
const logUnexpectedError = (error, res) => {
  const stack = String(error?.stack ?? "")
    .split("\n")
    .filter((line) => line.trimStart().startsWith("at "));
  httpLogger.logger.error(
    { requestId: res.locals.requestId, errorName: error?.name, errorCode: error?.code, stack },
    "Unexpected error",
  );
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

  const bodyParserError = getBodyParserError(error);
  if (bodyParserError) {
    const [code, message] = bodyParserError;
    res.status(error.status).json(errorResponse(code, message));
    return;
  }

  logUnexpectedError(error, res);
  const internalError = new AppError(500, "INTERNAL_ERROR", "An unexpected error occurred", [], false);
  res.status(internalError.statusCode).json(errorResponse(internalError.code, internalError.message));
};

module.exports = { notFoundHandler, errorHandler };
