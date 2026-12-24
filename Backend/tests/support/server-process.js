const { fork } = require("node:child_process");
const { createServer } = require("node:net");
const path = require("node:path");
const { MongoMemoryReplSet } = require("mongodb-memory-server");
const mongoose = require("mongoose");
const { createClient } = require("./test-api");

const BACKEND = path.join(__dirname, "../..");

const findFreePort = () =>
  new Promise((resolve) => {
    const probe = createServer().listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });

const startDatabase = async () => {
  const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = mongo.getUri("saaf-karachi-e2e");
  const connection = await mongoose.createConnection(uri).asPromise();
  return {
    uri,
    // Raw collections: what is really stored, independent of the application's models.
    collection: (name) => connection.collection(name),
    stop: async () => {
      await connection.close();
      await mongo.stop();
    },
  };
};

const createEnv = (uri, overrides = {}) => ({
  ...process.env,
  NODE_ENV: "test",
  MONGODB_URI: uri,
  JWT_ACCESS_SECRET: "e2e-access-secret",
  JWT_REFRESH_SECRET: "e2e-refresh-secret",
  CORS_ORIGINS: "http://localhost:5173",
  CLOUDINARY_CLOUD_NAME: "test",
  CLOUDINARY_API_KEY: "test",
  CLOUDINARY_API_SECRET: "test",
  DEMO_MODE: "false",
  ...overrides,
});

// Runs src/server.js exactly as `npm start` does, with fake external providers.
const startServer = async (uri, overrides) => {
  const port = await findFreePort();
  const child = fork("src/server.js", {
    cwd: BACKEND,
    env: { ...createEnv(uri, overrides), PORT: String(port) },
    execArgv: ["--require", path.join(__dirname, "fake-providers.js")],
    silent: true,
  });
  let output = "";
  child.stdout.on("data", (chunk) => (output += chunk));
  child.stderr.on("data", (chunk) => (output += chunk));
  const exited = new Promise((resolve) => {
    child.once("exit", (code, signal) => resolve({ code, signal }));
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  const request = createClient(baseUrl);
  const deadline = Date.now() + 30_000;
  while ((await request("GET", "/ready").catch(() => null))?.status !== 200) {
    if (child.exitCode !== null || Date.now() > deadline) {
      child.kill("SIGKILL");
      throw new Error(`Server did not become ready:\n${output}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  let lastId = 0;
  return {
    baseUrl,
    request,
    getOutput: () => output,
    // Changes the fake providers and returns their counters.
    providers: (set = {}) =>
      new Promise((resolve) => {
        const id = (lastId += 1);
        const onMessage = (message) => {
          if (message.id !== id) return;
          child.off("message", onMessage);
          resolve(message);
        };
        child.on("message", onMessage);
        child.send({ id, set });
      }),
    stop: (signal = "SIGTERM") => {
      child.kill(signal);
      return exited;
    },
  };
};

module.exports = { BACKEND, createEnv, startDatabase, startServer };
