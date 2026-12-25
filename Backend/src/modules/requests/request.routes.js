const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { idParamsSchema } = require("../../common/validation/id.schemas");
const { requireAuth, requireRole } = require("../auth/auth.middleware");
const { requirePhotos } = require("../media/photo-upload.middleware");
const { uploadRateLimiter } = require("../media/upload-limit.middleware");
const { USER_ROLES } = require("../users/user.constants");
const {
  createReportController,
  getMyRequestController,
  listDuplicatesController,
  listMyRequestsController,
} = require("./request.controller");
const { createReportBodySchema, duplicatesQuerySchema, listQuerySchema } = require("./request.schemas");

const requestRoutes = Router();

requestRoutes.use(requireAuth, requireRole(USER_ROLES.CITIZEN));

requestRoutes.post(
  "/",
  uploadRateLimiter,
  requirePhotos,
  validateRequest({ body: createReportBodySchema }),
  createReportController,
);
requestRoutes.get("/mine", validateRequest({ query: listQuerySchema }), listMyRequestsController);
requestRoutes.get("/duplicates", validateRequest({ query: duplicatesQuerySchema }), listDuplicatesController);
// Static paths must stay above this one.
requestRoutes.get("/:id", validateRequest({ params: idParamsSchema }), getMyRequestController);

module.exports = { requestRoutes };
