const { MongoMemoryReplSet } = require("mongodb-memory-server");

// Every integration test file gets its own throwaway MongoDB, as a one-member
// replica set because transactions need one. These values are
// set before src/ is loaded, and dotenv never overrides them, so the database in
// a developer's .env is not touched by tests.
const startTestDatabase = async () => {
  const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });

  process.env.NODE_ENV = "test";
  process.env.MONGODB_URI = mongo.getUri("saaf-karachi-test");
  process.env.JWT_ACCESS_SECRET = "test-access-secret";
  process.env.JWT_REFRESH_SECRET = "test-refresh-secret";
  process.env.CORS_ORIGINS = "http://localhost:5173";

  const { connectDatabase, disconnectDatabase } = require("../../src/database/mongoose");
  const { ensureIndexes } = require("../../src/database/indexes");
  const { models } = require("../../src/database/models");

  await connectDatabase();
  await ensureIndexes(models);

  return {
    stop: async () => {
      await disconnectDatabase();
      await mongo.stop();
    },
  };
};

module.exports = { startTestDatabase };
