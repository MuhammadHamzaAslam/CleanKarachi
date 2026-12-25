const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { after, before, beforeEach, test } = require("node:test");

Object.assign(process.env, {
  MONGODB_URI: "mongodb://127.0.0.1:1/unused",
  JWT_ACCESS_SECRET: "test-access-secret",
  JWT_REFRESH_SECRET: "test-refresh-secret",
});

const { TIMEOUT_MS, createGeminiAi } = require("../../src/adapters/ai/gemini.ai");

const JSON_SCHEMA = { type: "object" };
const input = {
  instruction: "List the items",
  image: { buffer: Buffer.from("picture"), mimeType: "image/png" },
  jsonSchema: JSON_SCHEMA,
};
let server;
let baseUrl;
let answer;
let received;

const replyWith = (status, body) => (res) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
};
const candidate = (...texts) => ({ candidates: [{ content: { parts: texts.map((text) => ({ text })) } }] });

before(async () => {
  server = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    received = { method: req.method, url: req.url, headers: req.headers, body: JSON.parse(Buffer.concat(chunks)) };
    answer(res);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.closeAllConnections();
  return new Promise((resolve) => server.close(resolve));
});

beforeEach(() => {
  process.env.GEMINI_API_KEY = "gemini-key";
  process.env.GEMINI_MODEL = "gemini-test";
  received = undefined;
});

test("sends the photo, the instruction and the schema, with the key only in a header", async () => {
  answer = replyWith(200, candidate('{"items"', ":[]}"));
  assert.deepEqual(await createGeminiAi({ baseUrl }).generateJson(input), { items: [] });

  assert.equal(received.method, "POST");
  assert.equal(received.url, "/v1beta/models/gemini-test:generateContent");
  assert.equal(received.headers["x-goog-api-key"], "gemini-key");
  assert.deepEqual(received.body, {
    systemInstruction: { parts: [{ text: "List the items" }] },
    contents: [
      {
        role: "user",
        parts: [{ inlineData: { mimeType: "image/png", data: Buffer.from("picture").toString("base64") } }],
      },
    ],
    generationConfig: { responseMimeType: "application/json", responseJsonSchema: JSON_SCHEMA },
  });
});

test("rejects provider errors with the status but not the provider's message", async () => {
  for (const status of [400, 403, 429, 500, 503]) {
    answer = replyWith(status, { error: { message: "secret provider detail" } });
    await assert.rejects(createGeminiAi({ baseUrl }).generateJson(input), (error) => {
      assert.equal(error.providerStatus, status);
      assert.equal(error.message.includes("secret"), false);
      return true;
    });
  }
});

test("rejects blocked, empty and malformed answers", async () => {
  for (const body of [
    { promptFeedback: { blockReason: "SAFETY" } },
    { candidates: [] },
    { candidates: [{ finishReason: "SAFETY" }] },
    { candidates: [{ content: { parts: [] } }] },
    candidate(""),
    candidate("Here is your list: bottle"),
    candidate('{"items":[{"name":"Bot'),
    "not json",
  ]) {
    answer = replyWith(200, body);
    await assert.rejects(createGeminiAi({ baseUrl }).generateJson(input), JSON.stringify(body));
  }
});

test("gives up after 15 seconds, also when the answer stalls half way", async () => {
  assert.equal(TIMEOUT_MS, 15_000);
  for (const stall of [() => {}, (res) => res.writeHead(200).write('{"candidates"')]) {
    answer = stall;
    await assert.rejects(createGeminiAi({ baseUrl, timeoutMs: 100 }).generateJson(input), { name: "TimeoutError" });
  }
});

test("rejects without a request when it is not configured or unreachable", async () => {
  for (const name of ["GEMINI_API_KEY", "GEMINI_MODEL"]) {
    const value = process.env[name];
    process.env[name] = "";
    await assert.rejects(createGeminiAi({ baseUrl }).generateJson(input), { message: "Gemini is not configured" });
    process.env[name] = value;
  }
  assert.equal(received, undefined);
  await assert.rejects(createGeminiAi({ baseUrl: "http://127.0.0.1:1" }).generateJson(input));
});
