require("dotenv/config");
const { z } = require("zod");

const booleanFromEnv = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const portFromEnv = z
  .string()
  .default("4000")
  .transform((value, context) => {
    const port = Number(value);

    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      context.addIssue({ code: "custom", message: "PORT must be an integer between 1 and 65535" });
      return z.NEVER;
    }

    return port;
  });

const corsOriginsFromEnv = z
  .string()
  .default("http://localhost:8081,http://localhost:5173")
  .transform((value) => value.split(",").map((origin) => origin.trim()).filter(Boolean))
  .refine((origins) => origins.length > 0, "CORS_ORIGINS must contain at least one origin");

const optionalSecret = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: portFromEnv,
  MONGODB_URI: z.string().trim().min(1, "MONGODB_URI is required"),
  JWT_ACCESS_SECRET: z.string().trim().min(1, "JWT_ACCESS_SECRET is required"),
  JWT_REFRESH_SECRET: z.string().trim().min(1, "JWT_REFRESH_SECRET is required"),
  CORS_ORIGINS: corsOriginsFromEnv,
  CLOUDINARY_CLOUD_NAME: optionalSecret,
  CLOUDINARY_API_KEY: optionalSecret,
  CLOUDINARY_API_SECRET: optionalSecret,
  GEMINI_API_KEY: optionalSecret,
  GEMINI_MODEL: optionalSecret,
  EMAIL_PROVIDER_KEY: optionalSecret,
  DEMO_MODE: booleanFromEnv,
});

const parseEnv = (source) => {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    throw new Error(`Invalid environment configuration: ${result.error.message}`);
  }

  return result.data;
};

const getEnv = (source = process.env) => parseEnv(source);

module.exports = { envSchema, parseEnv, getEnv };
