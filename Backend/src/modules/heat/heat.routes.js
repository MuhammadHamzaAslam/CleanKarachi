const { Router } = require("express");
const { validateRequest } = require("../../common/middleware/validate-request");
const { getHeatController } = require("./heat.controller");
const { heatQuerySchema } = require("./heat.schemas");

const heatRoutes = Router();

// Public (plan H5): heat safety does not need an account.
heatRoutes.get("/", validateRequest({ query: heatQuerySchema }), getHeatController);

module.exports = { heatRoutes };
