import { randomUUID } from "node:crypto";
import pinoHttp from "pino-http";

export const httpLogger = pinoHttp({
  genReqId: (req) => req.headers["x-request-id"]?.toString() || randomUUID(),
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers.set-cookie",
      "req.body.password",
      "req.body.passwordHash",
      "req.body.token",
      "req.body.refreshToken",
    ],
    censor: "[REDACTED]",
  },
});
