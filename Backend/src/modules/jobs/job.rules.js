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

const isHeldBy = (job, volunteerId, now) =>
  job.status === JOB_STATUSES.CLAIMED && String(job.volunteerId) === volunteerId && !isClaimExpired(job, now);

// Garbage jobs that are open, or whose claim ran out. Hazardous ones never qualify.
const isClaimable = (job, now) =>
  job.kind === REQUEST_TYPES.GARBAGE_REPORT &&
  job.category !== CATEGORIES.HAZARDOUS &&
  (job.status === JOB_STATUSES.OPEN || isClaimExpired(job, now));

const claimCutoff = (now) => new Date(now.getTime() - CLAIM_DURATION_MS);

// The same availability rule as a query (CG-05). Hazardous jobs are listed as a warning.
const availableJobsFilter = (now) => ({
  kind: REQUEST_TYPES.GARBAGE_REPORT,
  $or: [
    { status: JOB_STATUSES.OPEN },
    { status: JOB_STATUSES.CLAIMED, claimedAt: { $lte: claimCutoff(now) } },
  ],
});

// Garbage that is still there, for the public map. Pickups are left out: their
// location is someone's home.
const publicJobsFilter = () => ({
  kind: REQUEST_TYPES.GARBAGE_REPORT,
  status: { $in: [JOB_STATUSES.OPEN, JOB_STATUSES.CLAIMED] },
});

// A claim this volunteer still holds.
const activeClaimFilter = ({ volunteerId, now }) => ({ volunteerId, claimedAt: { $gt: claimCutoff(now) } });

// One volunteer's jobs. An expired claim no longer belongs to them.
const claimedJobsFilter = ({ volunteerId, status, now }) => ({
  status,
  ...(status === JOB_STATUSES.CLAIMED ? activeClaimFilter({ volunteerId, now }) : { volunteerId }),
});

const expiredClaimsFilter = ({ volunteerId, now }) => ({
  volunteerId,
  status: JOB_STATUSES.CLAIMED,
  claimedAt: { $lte: claimCutoff(now) },
});

// CG-04: available garbage jobs for every citizen, plus the viewer's own claims.
const visibleJobsFilter = ({ viewerId, now }) => ({
  $or: [
    availableJobsFilter(now),
    { volunteerId: viewerId, status: { $in: [JOB_STATUSES.CLAIMED, JOB_STATUSES.DONE] } },
  ],
});

module.exports = {
  CLAIM_DURATION_MS,
  activeClaimFilter,
  availableJobsFilter,
  claimedJobsFilter,
  expiredClaimsFilter,
  getClaimExpiry,
  isClaimable,
  isClaimExpired,
  isHeldBy,
  publicJobsFilter,
  visibleJobsFilter,
};
