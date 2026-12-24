const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { idParamsSchema } = require("../../common/validation/id.schemas");
const { requireAuth, requireRole } = require("../auth/auth.middleware");
const { requirePhotos } = require("../media/photo-upload.middleware");
const { uploadRateLimiter } = require("../media/upload-limit.middleware");
const { USER_ROLES } = require("../users/user.constants");
const {
  claimJobController,
  completeJobController,
  getJobController,
  listClaimedJobsController,
  listNearbyJobsController,
  releaseJobController,
} = require("./job.controller");
const { claimedQuerySchema, nearbyQuerySchema } = require("./job.schemas");

const jobRoutes = Router();
const citizenOnly = [requireAuth, requireRole(USER_ROLES.CITIZEN)];

jobRoutes.get("/nearby", citizenOnly, validateRequest({ query: nearbyQuerySchema }), listNearbyJobsController);
jobRoutes.get("/claimed", citizenOnly, validateRequest({ query: claimedQuerySchema }), listClaimedJobsController);
// Static paths must stay above this one.
jobRoutes.get("/:id", citizenOnly, validateRequest({ params: idParamsSchema }), getJobController);
jobRoutes.post("/:id/claim", citizenOnly, validateRequest({ params: idParamsSchema }), claimJobController);
jobRoutes.post("/:id/release", citizenOnly, validateRequest({ params: idParamsSchema }), releaseJobController);
jobRoutes.post(
  "/:id/done",
  citizenOnly,
  uploadRateLimiter,
  validateRequest({ params: idParamsSchema }),
  requirePhotos,
  completeJobController,
);

module.exports = { jobRoutes };
