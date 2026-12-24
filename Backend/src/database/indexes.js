const ensureIndexes = async (models) => {
  await Promise.all(models.map((model) => model.createIndexes()));
};

module.exports = { ensureIndexes };
