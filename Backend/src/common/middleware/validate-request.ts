import type { NextFunction, Request, RequestHandler, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors/app-error";

type RequestPart = "body" | "params" | "query";

type RequestSchemas = Partial<Record<RequestPart, z.ZodType>>;

export const validateRequest = (schemas: RequestSchemas): RequestHandler => (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    for (const part of ["body", "params", "query"] as const) {
      const schema = schemas[part];
      if (schema) {
        req[part] = schema.parse(req[part]);
      }
    }
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(
        new AppError(
          400,
          "VALIDATION_ERROR",
          "Request validation failed",
          error.issues.map((issue) => ({ path: issue.path, message: issue.message, code: issue.code })),
        ),
      );
      return;
    }
    next(error);
  }
};
