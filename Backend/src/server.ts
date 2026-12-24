
import app from "./app";
import { getEnv } from "./config/env";
import { connectDatabase } from "./database/mongoose";

const env = getEnv();

const startServer = async (): Promise<void> => {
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
