const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { Types } = require("mongoose");
const { reportFields, reportForm } = require("../support/reports");
const { startDatabase, startServer } = require("../support/server-process");

const HOUR = 60 * 60 * 1000;
let database;
let server;
let reporter;
let first;
let second;

const objectId = (id) => new Types.ObjectId(id);
const call = (method, path, account, options = {}) =>
  server.request(method, `/api/v1${path}`, { token: account?.token, ...options });
const report = async (account, fields = reportFields(), photos = 1) =>
  call("POST", "/requests", account, { form: await reportForm(fields, { photos }) });
const done = async (jobId, account, photos = 1) =>
  call("POST", `/jobs/${jobId}/done`, account, { form: await reportForm({}, { photos }) });
const act = (action, jobId, account) => call("POST", `/jobs/${jobId}/${action}`, account);
const nearbyIds = async (account) =>
  (await call("GET", "/jobs/nearby?lat=24.93&lng=67.11", account)).body.data.map((job) => job.id);
const assertError = (result, status, code) =>
  assert.deepEqual([result.status, result.body.error?.code], [status, code]);

const register = async (name) => {
  const credentials = { email: `${name}@example.com`, password: "correct-horse" };
  const { status, body } = await call("POST", "/auth/register", null, { body: { name, ...credentials } });
  assert.equal(status, 201);
  return { id: body.data.user.id, token: body.data.accessToken, credentials };
};

before(async () => {
  database = await startDatabase();
  server = await startServer(database.uri);
  [reporter, first, second] = [await register("reporter"), await register("first"), await register("second")];
});

after(async () => {
  await server?.stop();
  await database?.stop();
});

test("the golden path: report, claim, release, expiry, takeover, proof", async () => {
  const login = await call("POST", "/auth/login", null, { body: reporter.credentials });
  assert.equal(login.status, 200);
  const signedIn = { token: login.body.data.accessToken };
  assert.equal((await call("GET", "/auth/me", signedIn)).body.data.id, reporter.id);

  // Report, then the same report again as after a lost reply.
  const fields = reportFields({ address: "Block 13" });
  const created = await report(signedIn, fields, 2);
  const repeated = await report(signedIn, fields, 2);
  assert.deepEqual([created.status, repeated.status], [201, 200]);
  assert.deepEqual(repeated.body, created.body);
  const { requestId, jobId } = created.body.data;
  const reporterSees = async () => {
    const { data } = (await call("GET", `/requests/${requestId}`, reporter)).body;
    return [data.status, data.job.status];
  };
  assert.deepEqual(await reporterSees(), ["SUBMITTED", "OPEN"]);
  assert.deepEqual(await nearbyIds(first), [jobId]);

  // The first volunteer takes the job; nobody else can touch it.
  assert.equal((await act("claim", jobId, first)).status, 200);
  assert.deepEqual(await reporterSees(), ["SUBMITTED", "CLAIMED"]);
  assert.deepEqual(await nearbyIds(second), []);
  assertError(await act("claim", jobId, second), 409, "JOB_ALREADY_CLAIMED");
  assertError(await act("release", jobId, second), 409, "INVALID_TRANSITION");
  assertError(await done(jobId, second), 409, "INVALID_TRANSITION");
  assertError(await done(jobId, first, 0), 400, "VALIDATION_ERROR");

  // Released, claimed by the second volunteer, who lets it expire.
  assert.equal((await act("release", jobId, first)).status, 200);
  assert.deepEqual(await reporterSees(), ["SUBMITTED", "OPEN"]);
  assert.equal((await act("claim", jobId, second)).status, 200);
  await database
    .collection("jobs")
    .updateOne({ _id: objectId(jobId) }, { $set: { claimedAt: new Date(Date.now() - 25 * HOUR) } });
  assert.deepEqual(await nearbyIds(first), [jobId]);
  assertError(await done(jobId, second), 409, "INVALID_TRANSITION");

  // The first volunteer takes over and finishes.
  assert.equal((await act("claim", jobId, first)).status, 200);
  const finished = await done(jobId, first, 2);
  assert.deepEqual([finished.status, finished.body.data.status], [200, "DONE"]);
  assert.deepEqual(await reporterSees(), ["RESOLVED", "DONE"]);
  const detail = (await call("GET", `/requests/${requestId}`, reporter)).body;
  assert.equal(detail.data.job.afterPhotos.length, 2);
  for (const secret of [first.id, second.id, "first@example.com"]) {
    assert.equal(JSON.stringify(detail).includes(secret), false);
  }
  assertError(await done(jobId, first), 409, "INVALID_TRANSITION");
  assertError(await act("claim", jobId, second), 409, "INVALID_TRANSITION");
  assert.deepEqual(await nearbyIds(second), []);

  // What is really stored.
  const job = await database.collection("jobs").findOne({ _id: objectId(jobId) });
  assert.deepEqual([job.status, String(job.volunteerId), job.version], ["DONE", first.id, 6]);
  assert.equal(await database.collection("requests").countDocuments({ citizenId: objectId(reporter.id) }), 1);
  const media = await database.collection("media").find().toArray();
  assert.deepEqual(
    media.map((item) => [item.purpose, String(item.attachedTo)]).sort(),
    [["AFTER", jobId], ["AFTER", jobId], ["REPORT", requestId], ["REPORT", requestId]],
  );
  assert.equal((await server.providers()).storedPhotos, 4);
  const history = await database.collection("histories").find().sort({ _id: 1 }).toArray();
  assert.deepEqual(
    history.map(({ entityType, from, to }) => `${entityType} ${from}>${to}`),
    [
      "JOB OPEN>CLAIMED", "JOB CLAIMED>OPEN", "JOB OPEN>CLAIMED", "JOB CLAIMED>OPEN", "JOB OPEN>CLAIMED",
      "JOB CLAIMED>DONE", "REQUEST SUBMITTED>RESOLVED",
    ],
  );
  const claims = await database.collection("users").find().toArray();
  assert.deepEqual(claims.map((user) => user.activeClaims), [0, 0, 0]);
});

test("parallel claims have one winner, and parallel proofs finish once", async () => {
  const { jobId } = (await report(reporter)).body.data;
  const claims = await Promise.all([act("claim", jobId, first), act("claim", jobId, second)]);
  assert.deepEqual(claims.map((result) => result.status).sort(), [200, 409]);
  const winner = claims[0].status === 200 ? first : second;
  const proofs = await Promise.all([done(jobId, winner), done(jobId, winner)]);
  assert.deepEqual(proofs.map((result) => result.status).sort(), [200, 409]);
});

test("a storage outage changes nothing, and a retry works", async () => {
  const { storedPhotos } = await server.providers({ storageDown: true });
  const fields = reportFields();
  const failed = await report(reporter, fields);
  assertError(failed, 500, "INTERNAL_ERROR");
  await server.providers({ storageDown: false });
  const { status, body } = await report(reporter, fields);
  assert.equal(status, 201);

  const { jobId } = body.data;
  await act("claim", jobId, first);
  await server.providers({ storageDown: true });
  assertError(await done(jobId, first), 500, "INTERNAL_ERROR");
  await server.providers({ storageDown: false });
  assert.equal((await done(jobId, first)).status, 200);
  assert.equal((await server.providers()).storedPhotos, storedPhotos + 2);
  assert.equal(await database.collection("media").countDocuments({ attachedTo: null }), 0);
  assert.equal(server.getOutput().includes("secret storage detail"), false);
});

test("every private route refuses guests, staff and strangers", async () => {
  const { requestId, jobId } = (await report(reporter)).body.data;
  const staff = await register("staff");
  await database.collection("users").updateOne({ _id: objectId(staff.id) }, { $set: { role: "ADMIN" } });

  for (const [method, path] of [
    ["POST", "/requests"],
    ["GET", "/requests/mine"],
    ["GET", `/requests/${requestId}`],
    ["GET", "/jobs/nearby?lat=24.93&lng=67.11"],
    ["GET", "/jobs/claimed"],
    ["GET", `/jobs/${jobId}`],
    ["POST", `/jobs/${jobId}/claim`],
    ["POST", `/jobs/${jobId}/release`],
    ["POST", `/jobs/${jobId}/done`],
  ]) {
    assertError(await call(method, path, null), 401, "UNAUTHENTICATED");
    assertError(await call(method, path, staff), 403, "FORBIDDEN");
  }
  assertError(await call("GET", `/requests/${requestId}`, first), 404, "NOT_FOUND");
  const job = await database.collection("jobs").findOne({ _id: objectId(jobId) });
  assert.deepEqual([job.status, job.version], ["OPEN", 0]);
});

test("the server log holds no passwords, tokens, emails or coordinates", async () => {
  const output = server.getOutput();
  assert.ok(output.includes("/api/v1/jobs/nearby"));
  for (const secret of ["correct-horse", reporter.token, "reporter@example.com", "24.93"]) {
    assert.equal(output.includes(secret), false, secret);
  }
});
