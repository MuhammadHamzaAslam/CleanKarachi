const { randomUUID } = require("node:crypto");
const pinoHttp = require("pino-http");

// Query strings are left out of the logs: they carry the user's coordinates.
const withoutQuery = (req) => ({ ...req, url: req.url.split("?")[0], query: undefined });

const httpLogger = pinoHttp({
  serializers: { req: withoutQuery },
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

module.exports = { httpLogger, withoutQuery };
