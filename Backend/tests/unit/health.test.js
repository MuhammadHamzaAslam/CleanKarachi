const assert = require("node:assert/strict");
const test = require("node:test");
const { getHealthStatus, getReadinessStatus } = require("../../src/modules/health/health.service");

test("health reports the process as alive", () => {
  const result = getHealthStatus();

  assert.equal(result.status, "ok");
  assert.equal(result.service, "cleankarachi-backend");
  assert.doesNotThrow(() => new Date(result.timestamp).toISOString());
});

test("readiness reports disconnected MongoDB as not ready", () => {
  const result = getReadinessStatus();

  assert.equal(result.status, "not_ready");
  assert.equal(result.database, "disconnected");
});
