const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { requireAuth, requireRole } = require("../auth/auth.middleware");
const { USER_ROLES } = require("../users/user.constants");
const { listNearbyJobsController } = require("./job.controller");
const { nearbyQuerySchema } = require("./job.schemas");

const jobRoutes = Router();

jobRoutes.get(
  "/nearby",
  requireAuth,
  requireRole(USER_ROLES.CITIZEN),
  validateRequest({ query: nearbyQuerySchema }),
  listNearbyJobsController,
);

module.exports = { jobRoutes };
