const assert = require("node:assert/strict");
const test = require("node:test");
const { checkProductionConfig } = require("../../src/config/production-check");

const ready = {
  NODE_ENV: "production",
  TRUST_PROXY_HOPS: "1",
  MONGODB_URI: "mongodb+srv://user:db-password@cluster.example.net/saaf",
  JWT_ACCESS_SECRET: "a".repeat(32),
  JWT_REFRESH_SECRET: "b".repeat(32),
  CORS_ORIGINS: "https://saaf.example.com,https://www.saaf.example.com",
  CLOUDINARY_CLOUD_NAME: "cloud",
  CLOUDINARY_API_KEY: "key",
  CLOUDINARY_API_SECRET: "cloud-secret",
  GEMINI_API_KEY: "gemini-key",
  GEMINI_MODEL: "gemini-model",
};
const problems = (overrides) => checkProductionConfig({ ...ready, ...overrides }).problems;

test("accepts a complete production configuration", () => {
  assert.deepEqual(checkProductionConfig(ready), { problems: [], warnings: [] });
});

test("finds each unsafe or incomplete setting", () => {
  for (const [overrides, name] of [
    [{ NODE_ENV: "development" }, "NODE_ENV"],
    [{ MONGODB_URI: "mongodb://127.0.0.1:27017/x" }, "MONGODB_URI"],
    [{ MONGODB_URI: "cluster.example.net" }, "MONGODB_URI"],
    [{ MONGODB_URI: "" }, "MONGODB_URI"],
    [{ JWT_ACCESS_SECRET: "short" }, "JWT_ACCESS_SECRET"],
    [{ JWT_REFRESH_SECRET: "a".repeat(32) }, "JWT secrets"],
    [{ CORS_ORIGINS: undefined, CORS_ORIGIN: "https://saaf.example.com" }, "CORS_ORIGINS"],
    [{ CORS_ORIGINS: "http://saaf.example.com" }, "CORS_ORIGINS"],
    [{ CORS_ORIGINS: "https://saaf.example.com/" }, "CORS_ORIGINS"],
    [{ CORS_ORIGINS: "https://saaf.example.com,http://localhost:5173" }, "CORS_ORIGINS"],
    [{ CORS_ORIGINS: "*" }, "CORS_ORIGINS"],
    [{ CLOUDINARY_API_SECRET: "" }, "CLOUDINARY_API_SECRET"],
    [{ PORT: "zero" }, "PORT"],
    [{ TRUST_PROXY_HOPS: "true" }, "TRUST_PROXY_HOPS"],
  ]) {
    const found = problems(overrides);
    assert.equal(found.length, 1, JSON.stringify(overrides));
    assert.ok(found[0].includes(name), found[0]);
  }
});

test("warns about demo mode and an unset proxy count", () => {
  const { problems: found, warnings } = checkProductionConfig({ ...ready, DEMO_MODE: "true", TRUST_PROXY_HOPS: "0" });
  assert.deepEqual(found, []);
  assert.equal(warnings.length, 2);
});

test("missing Gemini settings are only a warning, because reports work without AI", () => {
  for (const name of ["GEMINI_API_KEY", "GEMINI_MODEL"]) {
    const { problems: found, warnings } = checkProductionConfig({ ...ready, [name]: "" });
    assert.deepEqual([found.length, warnings.length], [0, 1], name);
  }
});

test("never prints a value", () => {
  const secrets = { MONGODB_URI: "bad-uri-value", JWT_ACCESS_SECRET: "bad-secret", CORS_ORIGINS: "bad-origin", PORT: "bad-port" };
  const output = JSON.stringify([
    checkProductionConfig({ ...ready, ...secrets }),
    checkProductionConfig({ ...ready, ...secrets, PORT: "4000" }),
  ]);
  for (const value of Object.values(secrets)) assert.equal(output.includes(value), false, value);
});
