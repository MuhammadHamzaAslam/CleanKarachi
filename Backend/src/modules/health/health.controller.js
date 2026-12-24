const { successResponse } = require("../../common/http/response");
const { getHealthStatus, getReadinessStatus } = require("./health.service");

const healthController = (_req, res) => {
  res.status(200).json(successResponse(getHealthStatus()));
};

const readinessController = (_req, res) => {
  const readiness = getReadinessStatus();
  res.status(readiness.status === "ready" ? 200 : 503).json(successResponse(readiness));
};

module.exports = { healthController, readinessController };
