const { Router } = require("express");
const { createRateLimiter } = require("../../common/middleware/rate-limit");
const { validateRequest } = require("../../common/middleware/validate-request");
const {
  loginController,
  logoutController,
  meController,
  refreshController,
  registerController,
} = require("./auth.controller");
const { requireAuth } = require("./auth.middleware");
const { loginBodySchema, refreshTokenBodySchema, registerBodySchema } = require("./auth.schemas");

// Attempts per IP per 15 minutes, counted separately for each endpoint.
const AUTH_ATTEMPT_LIMIT = 10;
// Higher, because every signed-in user refreshes about once per window and many can
// share one IP address. A 256-bit token cannot be guessed anyway.
const REFRESH_LIMIT = 100;

const authRoutes = Router();

authRoutes.post(
  "/register",
  createRateLimiter(AUTH_ATTEMPT_LIMIT),
  validateRequest({ body: registerBodySchema }),
  registerController,
);
authRoutes.post(
  "/login",
  createRateLimiter(AUTH_ATTEMPT_LIMIT),
  validateRequest({ body: loginBodySchema }),
  loginController,
);
authRoutes.post(
  "/refresh",
  createRateLimiter(REFRESH_LIMIT),
  validateRequest({ body: refreshTokenBodySchema }),
  refreshController,
);
authRoutes.post("/logout", requireAuth, validateRequest({ body: refreshTokenBodySchema }), logoutController);
authRoutes.get("/me", requireAuth, meController);

module.exports = { authRoutes };
