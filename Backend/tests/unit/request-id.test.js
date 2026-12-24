const assert = require("node:assert/strict");
const test = require("node:test");
const { requestIdMiddleware } = require("../../src/common/middleware/request-id");

const createResponse = () => {
  const headers = new Map();
  return {
    locals: {},
    setHeader(name, value) {
      headers.set(name.toLowerCase(), value);
    },
    headers,
  };
};

test("preserves a bounded caller request ID and exposes it in the response", () => {
  const req = {
    headers: { "x-request-id": "client-request-123" },
    get(name) {
      return this.headers[name.toLowerCase()];
    },
  };
  const res = createResponse();
  let nextCalled = false;

  requestIdMiddleware(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(res.locals.requestId, "client-request-123");
  assert.equal(res.headers.get("x-request-id"), "client-request-123");
});

test("replaces an oversized caller request ID with a generated ID", () => {
  const req = {
    headers: { "x-request-id": "x".repeat(129) },
    get(name) {
      return this.headers[name.toLowerCase()];
    },
  };
  const res = createResponse();

  requestIdMiddleware(req, res, () => undefined);

  assert.equal(typeof res.locals.requestId, "string");
  assert.equal(res.locals.requestId.length, 36);
  assert.equal(res.headers.get("x-request-id"), res.locals.requestId);
});
