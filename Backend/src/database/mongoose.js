const mongoose = require("mongoose");
const { getEnv } = require("../config/env");

let connectPromise;

const connectDatabase = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = mongoose
    .connect(getEnv().MONGODB_URI)
    .then(() => undefined)
    .finally(() => {
      connectPromise = undefined;
    });

  return connectPromise;
};

const disconnectDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

const isDatabaseReady = () => mongoose.connection.readyState === 1;

module.exports = { connectDatabase, disconnectDatabase, isDatabaseReady };
