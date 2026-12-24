
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: (process.env["CORS_ORIGIN"] || "http://localhost:5173")
      .split(",")
      .map((origin) => origin.trim()),
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(pinoHttp());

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
