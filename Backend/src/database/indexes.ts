import type { Model } from "mongoose";

export const ensureIndexes = async (models: readonly Model<unknown>[]): Promise<void> => {
  await Promise.all(models.map((model) => model.createIndexes()));
};
