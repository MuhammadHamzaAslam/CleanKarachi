const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { idParamsSchema } = require("../../common/validation/id.schemas");
const { requireAuth, requireRole } = require("../auth/auth.middleware");
const { USER_ROLES } = require("../users/user.constants");
const {
  createPlaceController,
  deletePlaceController,
  listPlacesController,
  updatePlaceController,
} = require("./place-admin.controller");
const { adminPlacesQuerySchema, createPlaceBodySchema, updatePlaceBodySchema } = require("./place-admin.schemas");

const adminPlaceRoutes = Router();
const adminOnly = [requireAuth, requireRole(USER_ROLES.ADMIN)];

adminPlaceRoutes.get("/places", adminOnly, validateRequest({ query: adminPlacesQuerySchema }), listPlacesController);
adminPlaceRoutes.post("/places", adminOnly, validateRequest({ body: createPlaceBodySchema }), createPlaceController);
adminPlaceRoutes.patch(
  "/places/:id",
  adminOnly,
  validateRequest({ params: idParamsSchema, body: updatePlaceBodySchema }),
  updatePlaceController,
);
adminPlaceRoutes.delete("/places/:id", adminOnly, validateRequest({ params: idParamsSchema }), deletePlaceController);

module.exports = { adminPlaceRoutes };
