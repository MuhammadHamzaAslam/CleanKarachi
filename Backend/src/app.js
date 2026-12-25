const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { getEnv } = require("./config/env");
const { httpLogger } = require("./common/logger/http");
const { errorHandler, notFoundHandler } = require("./common/middleware/error-handler");
const { createRateLimiter } = require("./common/middleware/rate-limit");
const { requestIdMiddleware } = require("./common/middleware/request-id");
const { aiRoutes } = require("./modules/ai/ai.routes");
const { authRoutes } = require("./modules/auth/auth.routes");
const { healthRoutes } = require("./modules/health/health.routes");
const { heatRoutes } = require("./modules/heat/heat.routes");
const { jobRoutes } = require("./modules/jobs/job.routes");
const { mapRoutes } = require("./modules/map/map.routes");
const { adminPlaceRoutes } = require("./modules/places/place-admin.routes");
const { placeRoutes } = require("./modules/places/place.routes");
const { requestRoutes } = require("./modules/requests/request.routes");

const env = getEnv();

const app = express();

app.disable("x-powered-by");
// Behind a proxy, req.ip is the visitor only if Express knows how many proxies to
// trust. Otherwise every visitor shares one rate limit.
app.set("trust proxy", env.TRUST_PROXY_HOPS);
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

// Before the limiter: a hosting platform that polls these must never get a 429.
app.use(healthRoutes);

// Per IP address. High enough for many people behind one Wi-Fi or mobile network;
// login, registration and uploads have their own strict limits.
app.use(createRateLimiter(1000));

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/requests", requestRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/heat", heatRoutes);
app.use("/api/v1/places", placeRoutes);
app.use("/api/v1/map", mapRoutes);
app.use("/api/v1/admin", adminPlaceRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
