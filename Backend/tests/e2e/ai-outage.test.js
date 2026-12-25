// The phase gate (plan L7): with the AI down, everything else still works.
const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { createPhoneJpeg } = require("../support/images");
const { reportFields, reportForm } = require("../support/reports");
const { startDatabase, startServer } = require("../support/server-process");

const BOTTLE = { name: "Bottle", material: "PLASTIC", recyclable: true, tip: "Dho kar alag rakhein" };
let database;
let server;
let reporter;
let volunteer;

const call = (method, path, account, options = {}) =>
  server.request(method, `/api/v1${path}`, { token: account?.accessToken, ...options });
const register = async (name) => {
  const { status, body } = await call("POST", "/auth/register", null, {
    body: { name, email: `${name}@example.com`, password: "correct-horse" },
  });
  assert.equal(status, 201);
  return body.data;
};
const detect = async (account) => {
  const form = new FormData();
  form.append("photo", new Blob([await createPhoneJpeg()]), "photo.jpg");
  return call("POST", "/ai/recyclables", account, { form });
};

// Report, claim, proof and heat, as one user journey.
const runCoreFlow = async (fields = reportFields()) => {
  const created = await call("POST", "/requests", reporter, { form: await reportForm(fields) });
  assert.equal(created.status, 201);
  const { requestId, jobId } = created.body.data;
  assert.equal((await call("POST", `/jobs/${jobId}/claim`, volunteer)).status, 200);
  assert.equal((await call("POST", `/jobs/${jobId}/done`, volunteer, { form: await reportForm({}) })).status, 200);
  assert.equal((await call("GET", "/heat?lat=24.93&lng=67.11")).body.data.level, "NORMAL");
  const { data } = (await call("GET", `/requests/${requestId}`, reporter)).body;
  assert.equal(data.status, "RESOLVED");
  return data;
};

before(async () => {
  database = await startDatabase();
  server = await startServer(database.uri, { GEMINI_API_KEY: "e2e-gemini-key", GEMINI_MODEL: "gemini-e2e" });
  reporter = await register("reporter");
  volunteer = await register("volunteer");
});

after(async () => {
  await server?.stop();
  await database?.stop();
});

test("a suggestion travels from the photo to the finished report", async () => {
  await server.providers({ ai: { items: [BOTTLE] } });
  const { status, body } = await detect(reporter);
  assert.deepEqual([status, body.data], [200, { items: [BOTTLE] }]);
  const report = await runCoreFlow(reportFields({ recyclables: JSON.stringify(body.data.items) }));
  assert.deepEqual(report.recyclables, [BOTTLE]);
});

test("with the AI down, only the suggestion fails", async () => {
  for (const mode of ["unreachable", "error", "malformed"]) {
    await server.providers({ ai: { mode } });
    const { status, body } = await detect(reporter);
    assert.deepEqual([status, body.error.code], [502, "AI_UNAVAILABLE"], mode);
    assert.equal(JSON.stringify(body).includes("secret"), false);
  }
  await runCoreFlow();
});

test("a session continues by refresh until logout", async () => {
  const refreshed = await call("POST", "/auth/refresh", null, { body: { refreshToken: reporter.refreshToken } });
  assert.equal(refreshed.status, 200);
  const pair = refreshed.body.data;
  assert.equal((await call("GET", "/auth/me", pair)).status, 200);
  assert.equal((await call("POST", "/auth/logout", pair, { body: { refreshToken: pair.refreshToken } })).status, 200);
  assert.equal((await call("POST", "/auth/refresh", null, { body: { refreshToken: pair.refreshToken } })).status, 401);

  const stored = JSON.stringify(await database.collection("sessions").find().toArray());
  const log = server.getOutput();
  for (const token of [reporter.refreshToken, pair.refreshToken, pair.accessToken, "e2e-gemini-key", "secret ai"]) {
    assert.equal(stored.includes(token), false);
    assert.equal(log.includes(token), false);
  }
  assert.ok(log.includes("Recyclable detection failed"));
});
