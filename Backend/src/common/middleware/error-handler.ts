import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { AppError, isAppError } from "../errors/app-error";
import { errorResponse } from "../http/response";

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json(errorResponse("NOT_FOUND", "Resource not found"));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res) => {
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
