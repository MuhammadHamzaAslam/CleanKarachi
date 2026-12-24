import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const MAX_REQUEST_ID_LENGTH = 128;

export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const suppliedId = req.get("x-request-id")?.trim();
  const requestId = suppliedId && suppliedId.length <= MAX_REQUEST_ID_LENGTH ? suppliedId : randomUUID();

  req.headers["x-request-id"] = requestId;
  res.locals["requestId"] = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
};
