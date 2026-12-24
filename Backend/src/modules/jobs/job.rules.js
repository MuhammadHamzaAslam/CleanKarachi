const { CATEGORIES, REQUEST_TYPES } = require("../requests/request.constants");
const { JOB_STATUSES } = require("./job.constants");

const CLAIM_DURATION_MS = 24 * 60 * 60 * 1000; // Plan I2.

const getClaimExpiry = (job) =>
  job.status === JOB_STATUSES.CLAIMED && job.claimedAt
    ? new Date(job.claimedAt.getTime() + CLAIM_DURATION_MS)
    : null;

const isClaimExpired = (job, now) => {
  const expiry = getClaimExpiry(job);
  return expiry !== null && expiry <= now;
};

// Garbage jobs that are open, or whose claim ran out. Hazardous ones never qualify.
const isClaimable = (job, now) =>
  job.kind === REQUEST_TYPES.GARBAGE_REPORT &&
  job.category !== CATEGORIES.HAZARDOUS &&
  (job.status === JOB_STATUSES.OPEN || isClaimExpired(job, now));

// The same availability rule as a query (CG-05). Hazardous jobs are listed as a warning.
const availableJobsFilter = (now) => ({
  kind: REQUEST_TYPES.GARBAGE_REPORT,
  $or: [
    { status: JOB_STATUSES.OPEN },
    { status: JOB_STATUSES.CLAIMED, claimedAt: { $lte: new Date(now.getTime() - CLAIM_DURATION_MS) } },
  ],
});

module.exports = { CLAIM_DURATION_MS, availableJobsFilter, getClaimExpiry, isClaimable, isClaimExpired };
