const { z } = require("zod");
const { AppError } = require("../errors/app-error");

const validateRequest = (schemas) => (req, _res, next) => {
  try {
    for (const part of ["body", "params", "query"]) {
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

module.exports = { validateRequest };
