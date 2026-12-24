const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { getEnv } = require("./config/env");
const { httpLogger } = require("./common/logger/http");
const { errorHandler, notFoundHandler } = require("./common/middleware/error-handler");
const { requestIdMiddleware } = require("./common/middleware/request-id");
const { authRoutes } = require("./modules/auth/auth.routes");
const { healthRoutes } = require("./modules/health/health.routes");

const env = getEnv();

const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(requestIdMiddleware);

app.use(
  cors({
    origin: env.CORS_ORIGINS,
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: false, limit: "2mb", parameterLimit: 100 }));

app.use(httpLogger);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  })
);

app.use(healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
