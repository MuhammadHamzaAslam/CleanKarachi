const assert = require("node:assert/strict");
const { after, before, mock, test } = require("node:test");
const express = require("express");
const { httpLogger } = require("../../src/common/logger/http");
const { errorHandler } = require("../../src/common/middleware/error-handler");

let server;
let baseUrl;

before(async () => {
  const app = express();
  app.use(express.json({ limit: "1kb" }));
  app.post("/echo", (req, res) => res.json(req.body));
  app.get("/boom", () => {
    throw new Error("database password leaked");
  });
  app.use(errorHandler);
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

const post = (body) =>
  fetch(`${baseUrl}/echo`, { method: "POST", headers: { "content-type": "application/json" }, body });

test("malformed JSON returns 400 VALIDATION_ERROR", async () => {
  const response = await post("{bad");
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, "VALIDATION_ERROR");
});

test("an oversized body returns 413", async () => {
  const response = await post(JSON.stringify({ value: "x".repeat(2048) }));
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error.code, "FILE_TOO_LARGE");
});

test("unknown errors stay a generic 500", async () => {
  const response = await fetch(`${baseUrl}/boom`);
  const text = await response.text();
  assert.equal(response.status, 500);
  assert.equal(JSON.parse(text).error.code, "INTERNAL_ERROR");
  assert.equal(text.includes("leaked"), false);
});

test("unexpected errors are logged with their origin but without the message", async () => {
  const log = mock.method(httpLogger.logger, "error", () => undefined);
  await fetch(`${baseUrl}/boom`);
  await post("{bad");
  assert.equal(log.mock.callCount(), 1);
  const [entry] = log.mock.calls[0].arguments;
  assert.equal(entry.errorName, "Error");
  assert.ok(entry.stack[0].includes("error-handler.test.js"));
  assert.equal(JSON.stringify(entry).includes("leaked"), false);
  mock.restoreAll();
});
