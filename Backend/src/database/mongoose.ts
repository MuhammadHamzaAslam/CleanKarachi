import mongoose from "mongoose";
import { getEnv } from "../config/env";

let connectPromise: Promise<void> | undefined;

export const connectDatabase = async (): Promise<void> => {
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

export const disconnectDatabase = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

export const isDatabaseReady = (): boolean => mongoose.connection.readyState === 1;
