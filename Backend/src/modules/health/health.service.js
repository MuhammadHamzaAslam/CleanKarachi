const { isDatabaseReady } = require("../../database/mongoose");

const getHealthStatus = () => ({
  status: "ok",
  service: "cleankarachi-backend",
  timestamp: new Date().toISOString(),
});

const getReadinessStatus = () => {
  const databaseReady = isDatabaseReady();

  return {
    status: databaseReady ? "ready" : "not_ready",
    database: databaseReady ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  };
};

module.exports = { getHealthStatus, getReadinessStatus };
