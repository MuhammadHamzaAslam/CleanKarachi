const { AppError } = require("../../common/errors/app-error");
const { HISTORY_ENTITIES } = require("../history/history.model");
const { recordHistory } = require("../history/history.service");
const { Job } = require("./job.model");
const { canTransition } = require("./job.transitions");

const invalidTransition = () =>
  new AppError(409, "INVALID_TRANSITION", "The job is no longer in a state that allows this action");

// The only way a job changes status. `guard` holds the ownership and timing
// conditions; it is part of the update filter, so a stale caller changes nothing.
// Status and history are written in the caller's transaction.
const transitionJob = async ({ jobId, from, to, guard = {}, set = {}, unset = [], actorId, note }, session) => {
  if (!canTransition(from, to)) {
    throw invalidTransition();
  }
  if (!session) {
    throw new Error("Job transitions must run inside a transaction");
  }

  const job = await Job.findOneAndUpdate(
    { ...guard, _id: jobId, status: from },
    {
      $set: { ...set, status: to },
      $inc: { version: 1 },
      ...(unset.length ? { $unset: Object.fromEntries(unset.map((field) => [field, 1])) } : {}),
    },
    { session, returnDocument: "after" },
  ).lean();
  if (!job) {
    throw invalidTransition();
  }

  await recordHistory([{ entityType: HISTORY_ENTITIES.JOB, entityId: jobId, from, to, actorId, note }], session);
  return job;
};

module.exports = { invalidTransition, transitionJob };
