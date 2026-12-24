const app = require("./app");
const { getEnv } = require("./config/env");
const { connectDatabase } = require("./database/mongoose");

const env = getEnv();

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(env.PORT, () => {
      console.log(`CleanCity API running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

void startServer();
