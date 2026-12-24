const rateLimit = require("express-rate-limit");
const { AppError } = require("../errors/app-error");

const WINDOW_MS = 15 * 60 * 1000;

const createRateLimiter = (limit) =>
  rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(429, "RATE_LIMITED", "Too many requests. Please try again later"));
    },
  });

module.exports = { createRateLimiter };
