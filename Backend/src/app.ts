
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { getEnv } from "./config/env";
import { httpLogger } from "./common/logger/http";
import { requestIdMiddleware } from "./common/middleware/request-id";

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

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "CleanCity API is running",
    timestamp: new Date().toISOString(),
  });
});

export default app;
