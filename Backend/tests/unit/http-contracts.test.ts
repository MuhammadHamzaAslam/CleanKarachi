import assert from "node:assert/strict";
import test from "node:test";
import { AppError } from "../../src/common/errors/app-error";
import { errorResponse, successResponse } from "../../src/common/http/response";

test("creates the locked success envelope", () => {
  assert.deepEqual(successResponse({ id: "123" }, { page: 1 }), {
    success: true,
    data: { id: "123" },
    meta: { page: 1 },
  });
});

test("creates the locked error envelope", () => {
  assert.deepEqual(errorResponse("VALIDATION_ERROR", "Invalid input", [{ path: ["name"] }]), {
    success: false,
    error: {
      code: "VALIDATION_ERROR",
      message: "Invalid input",
      details: [{ path: ["name"] }],
    },
  });
});

test("keeps AppError details and status", () => {
  const error = new AppError(409, "JOB_ALREADY_CLAIMED", "Job already claimed", [{ jobId: "123" }]);

  assert.equal(error.statusCode, 409);
  assert.equal(error.code, "JOB_ALREADY_CLAIMED");
  assert.deepEqual(error.details, [{ jobId: "123" }]);
});
