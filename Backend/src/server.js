const app = require("./app");
const { getEnv } = require("./config/env");
const { assertReleaseAllowed } = require("./config/release-gate");
const { ensureIndexes } = require("./database/indexes");
const { models } = require("./database/models");
const { connectDatabase, disconnectDatabase } = require("./database/mongoose");

const SHUTDOWN_TIMEOUT_MS = 25 * 1000;

const env = getEnv();

const listen = () =>
  new Promise((resolve, reject) => {
    const server = app.listen(env.PORT, (error) => (error ? reject(error) : resolve(server)));
  });

// Hosts send SIGTERM before replacing a version. Requests in progress, such as
// uploads, get time to finish; new ones are refused.
const stopOnSignal = (server) => {
  let stopping = false;
  const stop = async () => {
    if (stopping) return;
    stopping = true;
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
    await new Promise((resolve) => server.close(resolve));
    await disconnectDatabase();
    process.exit(0);
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
};

const startServer = async () => {
  try {
    // Checked here, so no start command can go around it, and before the database
    // is touched.
    if (env.NODE_ENV === "production") {
      assertReleaseAllowed(process.env);
    }
    await connectDatabase();
    await ensureIndexes(models);
    stopOnSignal(await listen());
    console.log(`CleanCity API running on port ${env.PORT}`);
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

void startServer();
