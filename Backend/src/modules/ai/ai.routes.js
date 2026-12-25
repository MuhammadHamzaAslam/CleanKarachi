const { Router } = require("express");
const { createUserRateLimiter } = require("../../common/middleware/rate-limit");
const { requireAuth, requireRole } = require("../auth/auth.middleware");
const { requireOnePhoto } = require("../media/photo-upload.middleware");
const { USER_ROLES } = require("../users/user.constants");
const { detectRecyclablesController } = require("./ai.controller");

// AI calls per user per 15 minutes. Low, because every call uses provider quota.
const AI_LIMIT = 10;

const aiRoutes = Router();

aiRoutes.post(
  "/recyclables",
  requireAuth,
  requireRole(USER_ROLES.CITIZEN),
  createUserRateLimiter(AI_LIMIT),
  requireOnePhoto,
  detectRecyclablesController,
);

module.exports = { aiRoutes };
