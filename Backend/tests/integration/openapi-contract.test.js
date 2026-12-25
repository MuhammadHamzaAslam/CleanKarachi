// Compares the published OpenAPI file with what the server really does: every
// success response, the error responses, and who may call what.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { after, before, mock, test } = require("node:test");
const { Ajv2020 } = require("ajv/dist/2020");
const addFormats = require("ajv-formats").default;
const openapi = require("../../docs/openapi.json");
const { createImage } = require("../support/images");
const { createPlace } = require("../support/places");
const { createAccount, mockStorage, postDone, reportFields, reportForm } = require("../support/reports");
const { startTestApi } = require("../support/test-api");

const MISSING_ID = "507f1f77bcf86cd799439011";
const POSITION = "lat=24.93&lng=67.11";
const BOTTLE = { name: "Bottle", material: "PLASTIC", recyclable: true, tip: "Dho kar alag rakhein" };

const ajv = addFormats(new Ajv2020({ strict: false, allErrors: true }));
ajv.addSchema({ ...openapi, $id: "openapi" });
const pointer = (...parts) =>
  `openapi#/${parts.map((part) => encodeURIComponent(String(part).replaceAll("~", "~0").replaceAll("/", "~1"))).join("/")}`;

const operations = Object.entries(openapi.paths).flatMap(([path, item]) =>
  Object.entries(item).map(([method, operation]) => ({ path, method, ...operation })),
);
const byOperationId = new Map(operations.map((operation) => [operation.operationId, operation]));
const seen = new Set();

let api;
let accounts;

before(async () => {
  api = await startTestApi();
  mockStorage();
  const { ai } = require("../../src/adapters/ai");
  const { weather } = require("../../src/adapters/weather");
  mock.method(ai, "generateJson", async () => ({ items: [BOTTLE] }));
  mock.method(weather, "getApparentTemperature", async () => 43);
  accounts = {
    citizen: await createAccount(),
    volunteer: await createAccount(),
    admin: await createAccount({ role: "ADMIN" }),
  };
});

after(() => api?.stop());

// Sends a request and requires the response to be documented, field by field.
const call = async (operationId, { id, query, account, ...options } = {}) => {
  const { path, method, responses } = byOperationId.get(operationId);
  const url = `${path.replace("{id}", id)}${query ? `?${query}` : ""}`;
  const result = await api.request(method.toUpperCase(), url, { token: account && accounts[account].token, ...options });
  const where = `${operationId} ${result.status}`;
  assert.ok(responses[result.status], `${where} is not documented`);
  const validate = ajv.getSchema(
    pointer("paths", path, method, "responses", result.status, "content", "application/json", "schema"),
  );
  assert.ok(validate(result.body), `${where}: ${ajv.errorsText(validate.errors)} in ${JSON.stringify(result.body)}`);
  seen.add(where);
  return result.body.data;
};

const photoForm = async (field) => {
  const form = new FormData();
  form.append(field, new Blob([await createImage()], { type: "image/jpeg" }), "photo.jpg");
  return form;
};

test("every documented success response matches the real one", async () => {
  await call("getHealth");
  await call("getReadiness");

  const credentials = { email: "ali@example.com", password: "correct-horse" };
  const { accessToken } = await call("register", { body: { name: "Ali", ...credentials } });
  const { refreshToken } = await call("login", { body: credentials });
  const pair = await call("refresh", { body: { refreshToken } });
  await call("getMe", { token: accessToken });
  await call("logout", { token: accessToken, body: { refreshToken: pair.refreshToken } });

  const fields = reportFields({ address: "Block 13", recyclables: JSON.stringify([BOTTLE]) });
  const { requestId, jobId } = await call("createReport", { account: "citizen", form: await reportForm(fields) });
  await call("createReport", { account: "citizen", form: await reportForm(fields) });
  assert.equal((await call("listDuplicateSuggestions", { account: "volunteer", query: `${POSITION}&category=HOUSEHOLD` })).length, 1);
  assert.equal((await call("listNearbyJobs", { account: "volunteer", query: POSITION })).length, 1);
  await call("getJob", { account: "volunteer", id: jobId });
  await call("getMyReport", { account: "citizen", id: requestId });

  await call("claimJob", { account: "volunteer", id: jobId });
  await call("releaseJob", { account: "volunteer", id: jobId });
  await call("claimJob", { account: "volunteer", id: jobId });
  await call("listClaimedJobs", { account: "volunteer" });
  await createPlace(100, { isDemo: true });
  await createPlace(200, { type: "SHADE", address: "Block 1" });
  assert.equal((await call("getPublicMap", { query: POSITION })).points.length, 3);

  await call("completeJob", { account: "volunteer", id: jobId, form: await photoForm("photos") });
  assert.equal((await call("listClaimedJobs", { account: "volunteer", query: "status=DONE" })).length, 1);
  assert.equal((await call("getMyReport", { account: "citizen", id: requestId })).job.status, "DONE");
  assert.equal((await call("listMyReports", { account: "citizen" })).length, 1);

  assert.equal((await call("getHeat", { query: POSITION })).places.length, 2);
  assert.equal((await call("listNearbyPlaces", { query: POSITION })).length, 2);
  await call("detectRecyclables", { account: "citizen", form: await photoForm("photo") });

  const place = { name: "Water Point", type: "DUSTBIN", location: { lng: 67.11, lat: 24.93 } };
  const { id } = await call("createPlace", { account: "admin", body: place });
  await call("updatePlace", { account: "admin", id, body: { address: "Block 2" } });
  assert.equal((await call("listPlaces", { account: "admin" })).length, 3);
  await call("deletePlace", { account: "admin", id });

  const documented = operations.flatMap(({ operationId, responses }) =>
    Object.keys(responses)
      .filter((status) => status < 300)
      .map((status) => `${operationId} ${status}`),
  );
  assert.deepEqual(documented.filter((response) => !seen.has(response)), []);
});

test("security and roles match the server for every operation", async () => {
  const tokens = Object.fromEntries(
    await Promise.all(
      ["CITIZEN", "TEAM_HEAD", "SUPERVISOR", "ADMIN"].map(async (role) => [role, (await createAccount({ role })).token]),
    ),
  );
  for (const operation of operations) {
    const { operationId, security } = operation;
    const roles = operation["x-roles"];
    assert.equal(security.length > 0, roles !== undefined, operationId);
    // Without a body or query, so an allowed caller changes nothing.
    const url = operation.path.replace("{id}", MISSING_ID);
    const send = async (token) => (await api.request(operation.method.toUpperCase(), url, { token })).status;

    assert.equal((await send()) === 401, roles !== undefined, `${operationId} as a guest`);
    if (roles) {
      for (const [role, token] of Object.entries(tokens)) {
        const status = await send(token);
        assert.notEqual(status, 401, `${operationId} as ${role}`);
        assert.equal(status === 403, !roles.includes(role), `${operationId} as ${role}`);
      }
    }
  }
});

test("typical failures are documented with their code", async () => {
  const jobOf = async (category) => {
    const form = await reportForm(reportFields({ category, clientRequestId: randomUUID() }));
    return (await call("createReport", { account: "citizen", form })).jobId;
  };
  const body = { name: "Ali", email: "sana@example.com", password: "correct-horse" };
  await call("register", { body });
  await call("register", { body });
  await call("register", { body: {} });
  await call("login", { body: { ...body, password: "wrong" } });
  await call("refresh", { body: { refreshToken: "unknown" } });
  await call("refresh", { body: {} });
  await call("getMe");

  const open = await jobOf("HOUSEHOLD");
  await call("releaseJob", { account: "volunteer", id: open });
  await call("claimJob", { account: "volunteer", id: open });
  await call("claimJob", { account: "citizen", id: open });
  await call("claimJob", { account: "volunteer", id: await jobOf("HAZARDOUS") });
  await call("getJob", { account: "volunteer", id: MISSING_ID });
  await call("getJob", { account: "volunteer", id: "x" });
  await call("getJob", { account: "admin", id: open });
  await call("getHeat");
  await call("updatePlace", { account: "admin", id: MISSING_ID, body: { name: "x" } });

  const textFile = new FormData();
  textFile.append("photo", new Blob(["not an image"]), "photo.jpg");
  await call("detectRecyclables", { account: "volunteer", form: textFile });
  const tooLarge = new FormData();
  tooLarge.append("photo", new Blob([Buffer.alloc(5 * 1024 * 1024 + 1)]), "photo.jpg");
  await call("detectRecyclables", { account: "volunteer", form: tooLarge });
  const { ai } = require("../../src/adapters/ai");
  mock.method(ai, "generateJson", async () => {
    throw new Error("down");
  });
  await call("detectRecyclables", { account: "volunteer", form: await photoForm("photo") });

  for (const failure of [
    "register 409", "register 400", "login 401", "refresh 401", "refresh 400", "getMe 401", "releaseJob 409",
    "claimJob 409", "getJob 404", "getJob 400", "getJob 403", "getHeat 400", "updatePlace 404",
    "detectRecyclables 415", "detectRecyclables 413", "detectRecyclables 502",
  ]) {
    assert.ok(seen.has(failure), failure);
  }
  assert.equal((await postDone(api, accounts.volunteer.token, open)).status, 200);
});
