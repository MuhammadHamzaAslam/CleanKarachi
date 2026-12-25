const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { getPublicMapController } = require("./map.controller");
const { publicMapQuerySchema } = require("./map.schemas");

const mapRoutes = Router();

// Public (plan H5).
mapRoutes.get("/public", validateRequest({ query: publicMapQuerySchema }), getPublicMapController);

module.exports = { mapRoutes };
