const { randomUUID } = require("node:crypto");

const MAX_REQUEST_ID_LENGTH = 128;

const requestIdMiddleware = (req, res, next) => {
  const suppliedId = req.get("x-request-id")?.trim();
  const requestId = suppliedId && suppliedId.length <= MAX_REQUEST_ID_LENGTH ? suppliedId : randomUUID();

  req.headers["x-request-id"] = requestId;
  res.locals["requestId"] = requestId;
  res.setHeader("X-Request-Id", requestId);
  next();
};

module.exports = { requestIdMiddleware };
