const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { after, before, test } = require("node:test");
const { TIMEOUT_MS, createOpenMeteoWeather } = require("../../src/adapters/weather/open-meteo.weather");

let server;
let baseUrl;
let respond;
let requestedUrl;

before(async () => {
  server = createServer((req, res) => {
    requestedUrl = req.url;
    respond(res);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.closeAllConnections();
  return new Promise((resolve) => server.close(resolve));
});

const ask = (options = {}) =>
  createOpenMeteoWeather({ baseUrl, ...options }).getApparentTemperature({ lat: 24.93, lng: 67.11 });
const json = (body, status = 200) => (res) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(typeof body === "string" ? body : JSON.stringify(body));
};

test("asks for the current apparent temperature and returns it", async () => {
  respond = json({ latitude: 24.9, current: { time: "2026-12-25T10:00", interval: 900, apparent_temperature: 41.9 } });
  assert.equal(await ask(), 41.9);
  assert.equal(requestedUrl, "/v1/forecast?latitude=24.93&longitude=67.11&current=apparent_temperature");
});

test("rejects provider errors and unexpected bodies", async () => {
  for (const response of [
    json({ error: true, reason: "bad" }, 400),
    json({}, 500),
    json("not json"),
    json({}),
    json({ current: {} }),
    json({ current: { apparent_temperature: null } }),
    json({ current: { apparent_temperature: "41" } }),
  ]) {
    respond = response;
    await assert.rejects(() => ask());
  }
});

test("gives up at the timeout, also when the body stalls", async () => {
  assert.equal(TIMEOUT_MS, 5000);
  for (const stall of [
    () => undefined,
    (res) => {
      res.writeHead(200, { "content-type": "application/json" });
      res.write('{"current":');
    },
  ]) {
    respond = stall;
    const started = Date.now();
    await assert.rejects(() => ask({ timeoutMs: 100 }), { name: "TimeoutError" });
    assert.ok(Date.now() - started < 2000);
  }
});

test("rejects when the provider cannot be reached", async () => {
  await assert.rejects(() => ask({ baseUrl: "http://127.0.0.1:1" }));
});
