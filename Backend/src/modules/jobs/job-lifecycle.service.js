const { AppError } = require("../../common/errors/app-error");
const { withTransaction } = require("../../database/transaction");
const { CATEGORIES, REQUEST_TYPES } = require("../requests/request.constants");
const { MAX_ACTIVE_CLAIMS, releaseClaimSlot, reserveClaimSlot } = require("../users/user.service");
const { ASSIGNEE_TYPES, JOB_STATUSES } = require("./job.constants");
const { Job } = require("./job.model");
const { getJobSummary } = require("./job-query.service");
const { activeClaimFilter, expiredClaimsFilter, isClaimExpired } = require("./job.rules");
const { invalidTransition, transitionJob } = require("./job-transition.service");

const CLAIM_FIELDS = ["volunteerId", "claimedAt"];

const loadJob = async (jobId, session) => {
  const job = await Job.findById(jobId).session(session).lean();
  if (!job) {
    throw new AppError(404, "NOT_FOUND", "Job not found");
  }
  return job;
};

// Returns an expired claim to OPEN and frees the volunteer's slot. Matching
// claimedAt protects a newer claim.
const expireClaim = async (job, session) => {
  await transitionJob(
    {
      jobId: job._id,
      from: JOB_STATUSES.CLAIMED,
      to: JOB_STATUSES.OPEN,
      guard: { volunteerId: job.volunteerId, claimedAt: job.claimedAt },
      set: { assigneeType: null },
      unset: CLAIM_FIELDS,
      actorId: null,
      note: "Claim expired",
    },
    session,
  );
  await releaseClaimSlot(job.volunteerId, session);
};

// Without this, a volunteer with three expired claims could never claim again.
const expireOwnClaims = async (volunteerId, now, session) => {
  const expired = await Job.find(expiredClaimsFilter({ volunteerId, now })).session(session).lean();
  for (const job of expired) {
    await expireClaim(job, session);
  }
};

const assertClaimable = (job, now) => {
  if (job.kind !== REQUEST_TYPES.GARBAGE_REPORT || job.category === CATEGORIES.HAZARDOUS) {
    throw new AppError(409, "JOB_NOT_CLAIMABLE", "This job is not available to volunteers");
  }
  if (job.status === JOB_STATUSES.CLAIMED && !isClaimExpired(job, now)) {
    throw new AppError(409, "JOB_ALREADY_CLAIMED", "Job already claimed");
  }
  if (job.status !== JOB_STATUSES.OPEN && job.status !== JOB_STATUSES.CLAIMED) {
    throw invalidTransition();
  }
};

// Parallel claims write the same job, so MongoDB aborts all but one transaction.
// The others run again, see the winner's claim, and are refused.
const claimJob = async ({ jobId, volunteerId }) => {
  const claimed = await withTransaction(async (session) => {
    const now = new Date();
    const job = await loadJob(jobId, session);
    assertClaimable(job, now);
    await expireOwnClaims(volunteerId, now, session);
    if (job.status === JOB_STATUSES.CLAIMED && String(job.volunteerId) !== volunteerId) {
      await expireClaim(job, session);
    }
    if (!(await reserveClaimSlot(volunteerId, session))) {
      throw new AppError(409, "CLAIM_LIMIT_REACHED", `You can hold at most ${MAX_ACTIVE_CLAIMS} active claims`);
    }

    return transitionJob(
      {
        jobId,
        from: JOB_STATUSES.OPEN,
        to: JOB_STATUSES.CLAIMED,
        set: { assigneeType: ASSIGNEE_TYPES.VOLUNTEER, volunteerId, claimedAt: now },
        actorId: volunteerId,
      },
      session,
    );
  });

  return getJobSummary(claimed, volunteerId);
};

// Only the volunteer holding an unexpired claim matches the guard.
const releaseJob = async ({ jobId, volunteerId }) => {
  const released = await withTransaction(async (session) => {
    await loadJob(jobId, session);
    const job = await transitionJob(
      {
        jobId,
        from: JOB_STATUSES.CLAIMED,
        to: JOB_STATUSES.OPEN,
        guard: activeClaimFilter({ volunteerId, now: new Date() }),
        set: { assigneeType: null },
        unset: CLAIM_FIELDS,
        actorId: volunteerId,
      },
      session,
    );
    await releaseClaimSlot(volunteerId, session);
    return job;
  });

  return getJobSummary(released, volunteerId);
};

module.exports = { claimJob, releaseJob };
