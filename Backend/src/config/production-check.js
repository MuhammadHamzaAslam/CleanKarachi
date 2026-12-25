const { envSchema } = require("./env");

const MIN_SECRET_LENGTH = 32;
const LOCAL_HOST = /localhost|127\.0\.0\.1|\[::1\]/;

const isPublicOrigin = (origin) => {
  const url = URL.canParse(origin) ? new URL(origin) : null;
  // Browsers send the bare origin, so a path or a trailing slash never matches.
  return url?.protocol === "https:" && url.origin === origin && !LOCAL_HOST.test(url.host);
};

// Finds settings that start the server but are wrong for production. Messages name
// variables and never contain their values.
const checkProductionConfig = (source) => {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const names = [...new Set(parsed.error.issues.map((issue) => issue.path[0]))];
    return { problems: names.map((name) => `${name} is missing or invalid`), warnings: [] };
  }

  const env = parsed.data;
  const problems = [];
  const warnings = [];
  const require = (ok, message) => ok || problems.push(message);

  require(env.NODE_ENV === "production", "NODE_ENV must be production");
  require(
    /^mongodb(\+srv)?:\/\//.test(env.MONGODB_URI) && !LOCAL_HOST.test(env.MONGODB_URI),
    "MONGODB_URI must be the connection string of a remote MongoDB",
  );
  for (const name of ["JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"]) {
    require(env[name].length >= MIN_SECRET_LENGTH, `${name} must have at least ${MIN_SECRET_LENGTH} characters`);
  }
  require(env.JWT_ACCESS_SECRET !== env.JWT_REFRESH_SECRET, "The two JWT secrets must be different");
  require(
    Boolean(source.CORS_ORIGINS) && env.CORS_ORIGINS.every(isPublicOrigin),
    "CORS_ORIGINS must list the https addresses of the frontend, without a trailing slash",
  );
  for (const name of ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"]) {
    require(env[name], `${name} is missing, so photo uploads would fail`);
  }

  if (env.TRUST_PROXY_HOPS === 0) {
    warnings.push("TRUST_PROXY_HOPS is 0: behind a hosting proxy, all visitors would share one rate limit");
  }
  if (!env.GEMINI_API_KEY || !env.GEMINI_MODEL) {
    warnings.push("GEMINI_API_KEY or GEMINI_MODEL is missing: recyclable detection will answer AI_UNAVAILABLE");
  }
  if (env.DEMO_MODE) {
    warnings.push("DEMO_MODE is on: anyone can request simulated heat, which is marked as simulated");
  }
  return { problems, warnings };
};

module.exports = { checkProductionConfig };
