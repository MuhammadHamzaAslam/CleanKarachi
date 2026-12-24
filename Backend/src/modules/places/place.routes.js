const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { listNearbyPlacesController } = require("./place.controller");
const { nearbyPlacesQuerySchema } = require("./place.schemas");

const placeRoutes = Router();

// Public (plan H5).
placeRoutes.get("/nearby", validateRequest({ query: nearbyPlacesQuerySchema }), listNearbyPlacesController);

module.exports = { placeRoutes };
