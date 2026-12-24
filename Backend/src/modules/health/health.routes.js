const { Router } = require("express");
const { healthController, readinessController } = require("./health.controller");

const healthRoutes = Router();

healthRoutes.get("/health", healthController);
healthRoutes.get("/ready", readinessController);

module.exports = { healthRoutes };
