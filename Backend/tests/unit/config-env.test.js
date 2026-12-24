const assert = require("node:assert/strict");
const test = require("node:test");
const { parseEnv } = require("../../src/config/env");

const validSource = {
  MONGODB_URI: "mongodb://localhost:27017/saaf-karachi",
  JWT_ACCESS_SECRET: "access-secret",
  JWT_REFRESH_SECRET: "refresh-secret",
};

test("parses defaults and comma-separated CORS origins", () => {
  const result = parseEnv({
    ...validSource,
    CORS_ORIGINS: "http://localhost:8081, http://localhost:5173",
    DEMO_MODE: "true",
  });

  assert.equal(result.PORT, 4000);
  assert.deepEqual(result.CORS_ORIGINS, ["http://localhost:8081", "http://localhost:5173"]);
  assert.equal(result.DEMO_MODE, true);
});

test("rejects missing required secrets and database URI", () => {
  assert.throws(() => parseEnv({}), /Invalid environment configuration/);
});

test("rejects an invalid port", () => {
  assert.throws(
    () => parseEnv({ ...validSource, PORT: "70000" }),
    /Invalid environment configuration/,
  );
});

test("accepts blank optional provider settings", () => {
  const result = parseEnv({
    ...validSource,
    CLOUDINARY_API_KEY: "",
    GEMINI_API_KEY: "",
    EMAIL_PROVIDER_KEY: "",
  });

  assert.equal(result.CLOUDINARY_API_KEY, undefined);
  assert.equal(result.GEMINI_API_KEY, undefined);
  assert.equal(result.EMAIL_PROVIDER_KEY, undefined);
});
