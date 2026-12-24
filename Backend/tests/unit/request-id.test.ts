import assert from "node:assert/strict";
import test from "node:test";
import { requestIdMiddleware } from "../../src/common/middleware/request-id";

const createResponse = () => {
  const headers = new Map<string, string>();
  return {
    locals: {} as Record<string, string>,
    setHeader(name: string, value: string) {
      headers.set(name.toLowerCase(), value);
    },
    headers,
  };
};

test("preserves a bounded caller request ID and exposes it in the response", () => {
  const req = {
    headers: { "x-request-id": "client-request-123" },
    get(name: string) {
      return this.headers[name.toLowerCase()];
    },
  } as never;
  const res = createResponse();
  let nextCalled = false;

  requestIdMiddleware(req, res as never, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(res.locals.requestId, "client-request-123");
  assert.equal(res.headers.get("x-request-id"), "client-request-123");
});

test("replaces an oversized caller request ID with a generated ID", () => {
  const req = {
    headers: { "x-request-id": "x".repeat(129) },
    get(name: string) {
      return this.headers[name.toLowerCase()];
    },
  } as never;
  const res = createResponse();

  requestIdMiddleware(req, res as never, () => undefined);

  assert.equal(typeof res.locals.requestId, "string");
  assert.equal(res.locals.requestId.length, 36);
  assert.equal(res.headers.get("x-request-id"), res.locals.requestId);
});
