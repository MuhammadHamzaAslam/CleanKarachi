const assert = require("node:assert/strict");
const test = require("node:test");
const { z } = require("zod");
const { AppError } = require("../../src/common/errors/app-error");
const { validateRequest } = require("../../src/common/middleware/validate-request");

test("validates and replaces request body data", () => {
  const req = { body: { page: "2" }, params: {}, query: {} };
  let nextCalled = false;
  const middleware = validateRequest({ body: z.object({ page: z.coerce.number().int().positive() }) });

  middleware(req, {}, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(req.body, { page: 2 });
});

test("passes validation failures to the shared error pipeline", () => {
  const req = { body: { page: "zero" }, params: {}, query: {} };
  let receivedError;
  const middleware = validateRequest({ body: z.object({ page: z.coerce.number().int().positive() }) });

  middleware(req, {}, (error) => {
    receivedError = error;
  });

  assert.equal(receivedError instanceof AppError, true);
  assert.equal(receivedError.code, "VALIDATION_ERROR");
  assert.equal(receivedError.statusCode, 400);
});
