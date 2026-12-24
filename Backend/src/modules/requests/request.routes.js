const { Router } = require("express");
const { createUserRateLimiter } = require("../../common/middleware/rate-limit");
const { validateRequest } = require("../../common/middleware/validate-request");
const { idParamsSchema } = require("../../common/validation/id.schemas");
const { requireAuth, requireRole } = require("../auth/auth.middleware");
const { requirePhotos } = require("../media/photo-upload.middleware");
const { USER_ROLES } = require("../users/user.constants");
const { createReportController, getMyRequestController, listMyRequestsController } = require("./request.controller");
const { createReportBodySchema, listQuerySchema } = require("./request.schemas");

// Uploads per user per 15 minutes.
const UPLOAD_LIMIT = 20;

const requestRoutes = Router();

requestRoutes.use(requireAuth, requireRole(USER_ROLES.CITIZEN));

requestRoutes.post(
  "/",
  createUserRateLimiter(UPLOAD_LIMIT),
  requirePhotos,
  validateRequest({ body: createReportBodySchema }),
  createReportController,
);
requestRoutes.get("/mine", validateRequest({ query: listQuerySchema }), listMyRequestsController);
requestRoutes.get("/:id", validateRequest({ params: idParamsSchema }), getMyRequestController);

module.exports = { requestRoutes };
