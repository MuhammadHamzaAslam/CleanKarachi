const { History } = require("./history.model");

// A session is mandatory: history must commit together with the state change.
const recordHistory = async (entries, session) => {
  if (!session) {
    throw new Error("History must be recorded inside a transaction");
  }
  await History.insertMany(entries, { session });
};

module.exports = { recordHistory };
