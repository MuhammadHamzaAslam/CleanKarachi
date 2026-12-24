const HOUR = 60 * 60 * 1000;

const hoursAgo = (hours) => new Date(Date.now() - hours * HOUR);

const createJob = (overrides = {}) => {
  const { Job } = require("../../src/modules/jobs/job.model");
  return Job.create({
    requestIds: [],
    kind: "GARBAGE_REPORT",
    category: "HOUSEHOLD",
    location: { type: "Point", coordinates: [67.11, 24.93] },
    ...overrides,
  });
};

// Moves an existing claim into the past.
const ageClaim = (jobId, hours) => {
  const { Job } = require("../../src/modules/jobs/job.model");
  return Job.updateOne({ _id: jobId, status: "CLAIMED" }, { claimedAt: hoursAgo(hours) });
};

const jobHistory = async (jobId) => {
  const { History } = require("../../src/modules/history/history.model");
  const entries = await History.find({ entityId: jobId }).sort({ _id: 1 }).lean();
  return entries.map(({ from, to, actorId, note }) => ({
    step: `${from}>${to}`,
    actorId: actorId && String(actorId),
    ...(note ? { note } : {}),
  }));
};

module.exports = { HOUR, ageClaim, createJob, hoursAgo, jobHistory };
