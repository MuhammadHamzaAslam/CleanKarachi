const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { getEnv } = require("./config/env");
const { httpLogger } = require("./common/logger/http");
const { errorHandler, notFoundHandler } = require("./common/middleware/error-handler");
const { createRateLimiter } = require("./common/middleware/rate-limit");
const { requestIdMiddleware } = require("./common/middleware/request-id");
const { authRoutes } = require("./modules/auth/auth.routes");
const { healthRoutes } = require("./modules/health/health.routes");
const { heatRoutes } = require("./modules/heat/heat.routes");
const { jobRoutes } = require("./modules/jobs/job.routes");
const { placeRoutes } = require("./modules/places/place.routes");
const { requestRoutes } = require("./modules/requests/request.routes");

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

app.use(createRateLimiter(100));

app.use(healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/requests", requestRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/heat", heatRoutes);
app.use("/api/v1/places", placeRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
