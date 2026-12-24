const app = require("./app");
const { getEnv } = require("./config/env");
const { ensureIndexes } = require("./database/indexes");
const { models } = require("./database/models");
const { connectDatabase } = require("./database/mongoose");

const env = getEnv();

const startServer = async () => {
  try {
    await connectDatabase();
    await ensureIndexes(models);

    app.listen(env.PORT, () => {
      console.log(`CleanCity API running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

void startServer();
