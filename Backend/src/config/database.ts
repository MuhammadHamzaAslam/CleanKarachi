
import mongoose from "mongoose";
import { getEnv } from "./env";

export const connectDatabase = async (): Promise<void> => {
  await mongoose.connect(getEnv().MONGODB_URI);

  console.log("MongoDB connected successfully");
};
