
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { getEnv } from "./config/env";
import { httpLogger } from "./common/logger/http";
import { errorHandler, notFoundHandler } from "./common/middleware/error-handler";
import { requestIdMiddleware } from "./common/middleware/request-id";
import { healthRoutes } from "./modules/health/health.routes";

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
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
