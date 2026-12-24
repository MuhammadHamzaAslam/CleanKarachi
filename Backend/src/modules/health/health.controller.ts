import type { RequestHandler } from "express";
import { successResponse } from "../../common/http/response";
import { getHealthStatus, getReadinessStatus } from "./health.service";

export const healthController: RequestHandler = (_req, res) => {
  res.status(200).json(successResponse(getHealthStatus()));
};

export const readinessController: RequestHandler = (_req, res) => {
  const readiness = getReadinessStatus();
  res.status(readiness.status === "ready" ? 200 : 503).json(successResponse(readiness));
};
