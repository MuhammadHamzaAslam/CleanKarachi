const assert = require("node:assert/strict");
const { fork } = require("node:child_process");
const { after, before, test } = require("node:test");
const { reportFields, reportForm } = require("../support/reports");
const { BACKEND, createEnv, startDatabase, startServer } = require("../support/server-process");

const onWindows = process.platform === "win32" && "Windows has no SIGTERM";
let database;

before(async () => {
  database = await startDatabase();
});
after(() => database?.stop());

const register = async (server, name) => {
  const body = { name, email: `${name}@example.com`, password: "correct-horse" };
  return (await server.request("POST", "/api/v1/auth/register", { body })).body.data.accessToken;
};

test("SIGTERM lets a running request finish, and data survives the restart", { skip: onWindows }, async () => {
  const server = await startServer(database.uri);
  const token = await register(server, "reporter");
  await server.providers({ weather: { mode: "hang" } });
  // This answer takes five seconds, so it is still running when the signal arrives.
  const running = server.request("GET", "/api/v1/heat?lat=24.93&lng=67.11");
  const created = await server.request("POST", "/api/v1/requests", { token, form: await reportForm(reportFields()) });
  const exited = server.stop("SIGTERM");
  assert.equal((await running).body.data.level, "UNKNOWN");
  assert.deepEqual(await exited, { code: 0, signal: null });
  await assert.rejects(() => server.request("GET", "/health"));

  const restarted = await startServer(database.uri);
  const mine = await restarted.request("GET", "/api/v1/requests/mine", { token });
  assert.deepEqual(mine.body.data.map((item) => item.id), [created.body.data.requestId]);
  await restarted.stop();
});

test("startup fails clearly when the port is taken or a variable is missing", async () => {
  const running = await startServer(database.uri);
  const start = (env) =>
    new Promise((resolve) => {
      const child = fork("src/server.js", { cwd: BACKEND, env, silent: true });
      let output = "";
      child.stdout.on("data", (chunk) => (output += chunk));
      child.stderr.on("data", (chunk) => (output += chunk));
      child.once("exit", (code) => resolve({ code, output }));
    });

  const taken = await start(createEnv(database.uri, { PORT: new URL(running.baseUrl).port }));
  assert.equal(taken.code, 1);
  assert.match(taken.output, /EADDRINUSE/);
  assert.doesNotMatch(taken.output, /running on port/);

  const missing = await start(createEnv(database.uri, { JWT_ACCESS_SECRET: "" }));
  assert.equal(missing.code, 1);
  assert.match(missing.output, /JWT_ACCESS_SECRET/);
  await running.stop();
});

test("an unapproved production start is refused before the database is touched", async () => {
  const child = fork("src/server.js", {
    cwd: BACKEND,
    env: createEnv("mongodb://db.invalid/production", {
      NODE_ENV: "production",
      JWT_ACCESS_SECRET: "a".repeat(32),
      JWT_REFRESH_SECRET: "b".repeat(32),
      CORS_ORIGINS: "https://saaf.example.com",
    }),
    silent: true,
  });
  let output = "";
  child.stderr.on("data", (chunk) => (output += chunk));
  const code = await new Promise((resolve) => child.once("exit", resolve));
  assert.equal(code, 1);
  assert.match(output, /Production start refused/);
  assert.match(output, /RELEASE_APPROVED_COMMIT/);
  assert.doesNotMatch(output, /ENOTFOUND|MongoServerSelectionError/);
});
