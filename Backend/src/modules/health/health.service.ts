import { isDatabaseReady } from "../../database/mongoose";

export type HealthStatus = {
  status: "ok";
  service: "cleankarachi-backend";
  timestamp: string;
};

export type ReadinessStatus = {
  status: "ready" | "not_ready";
  database: "connected" | "disconnected";
  timestamp: string;
};

export const getHealthStatus = (): HealthStatus => ({
  status: "ok",
  service: "cleankarachi-backend",
  timestamp: new Date().toISOString(),
});

export const getReadinessStatus = (): ReadinessStatus => {
  const databaseReady = isDatabaseReady();

  return {
    status: databaseReady ? "ready" : "not_ready",
    database: databaseReady ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  };
};
