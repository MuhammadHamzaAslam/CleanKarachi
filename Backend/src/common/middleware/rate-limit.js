const rateLimit = require("express-rate-limit");
const { AppError } = require("../errors/app-error");

const WINDOW_MS = 15 * 60 * 1000;

const createRateLimiter = (limit, options = {}) =>
  rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(429, "RATE_LIMITED", "Too many requests. Please try again later"));
    },
    ...options,
  });

// Use after requireAuth. Counts per account, so users behind one IP do not share a limit.
const createUserRateLimiter = (limit) =>
  createRateLimiter(limit, { keyGenerator: (req) => req.auth.userId });

module.exports = { createRateLimiter, createUserRateLimiter };
