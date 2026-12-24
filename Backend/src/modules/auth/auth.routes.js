const { Router } = require("express");
const { createRateLimiter } = require("../../common/middleware/rate-limit");
const { validateRequest } = require("../../common/middleware/validate-request");
const { loginController, meController, registerController } = require("./auth.controller");
const { requireAuth } = require("./auth.middleware");
const { loginBodySchema, registerBodySchema } = require("./auth.schemas");

// Attempts per IP per 15 minutes, counted separately for each endpoint.
const AUTH_ATTEMPT_LIMIT = 10;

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
authRoutes.get("/me", requireAuth, meController);

module.exports = { authRoutes };
