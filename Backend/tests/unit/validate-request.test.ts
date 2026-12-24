import assert from "node:assert/strict";
import test from "node:test";
import { z } from "zod";
import { AppError } from "../../src/common/errors/app-error";
import { validateRequest } from "../../src/common/middleware/validate-request";

test("validates and replaces request body data", () => {
  const req = { body: { page: "2" }, params: {}, query: {} } as never;
  let nextCalled = false;
  const middleware = validateRequest({ body: z.object({ page: z.coerce.number().int().positive() }) });

  middleware(req, {} as never, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(req.body, { page: 2 });
});

test("passes validation failures to the shared error pipeline", () => {
  const req = { body: { page: "zero" }, params: {}, query: {} } as never;
  let receivedError: unknown;
  const middleware = validateRequest({ body: z.object({ page: z.coerce.number().int().positive() }) });

  middleware(req, {} as never, (error) => {
    receivedError = error;
  });

  assert.equal(receivedError instanceof AppError, true);
  assert.equal((receivedError as AppError).code, "VALIDATION_ERROR");
  assert.equal((receivedError as AppError).statusCode, 400);
});
