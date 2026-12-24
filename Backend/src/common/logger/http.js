const { randomUUID } = require("node:crypto");
const pinoHttp = require("pino-http");

const httpLogger = pinoHttp({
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

module.exports = { httpLogger };
