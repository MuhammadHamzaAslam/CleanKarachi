const { AppError } = require("../../common/errors/app-error");
const { httpLogger } = require("../../common/logger/http");
const { withTransaction } = require("../../database/transaction");
const { MEDIA_PURPOSES } = require("../media/media.constants");
const { attachMedia, discardMedia, includesMedia, storePhotos } = require("../media/media.service");
const { CATEGORIES, REQUEST_TYPES } = require("../requests/request.constants");
const { resolveRequests } = require("../requests/request-resolution.service");
const { MAX_ACTIVE_CLAIMS, releaseClaimSlot, reserveClaimSlot } = require("../users/user.service");
const { ASSIGNEE_TYPES, JOB_STATUSES } = require("./job.constants");
const { Job } = require("./job.model");
const { getJobSummary } = require("./job-query.service");
const { activeClaimFilter, expiredClaimsFilter, isClaimExpired, isHeldBy } = require("./job.rules");
const { invalidTransition, transitionJob } = require("./job-transition.service");

const { logger } = httpLogger;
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

const saveCompletion = ({ jobId, volunteerId, media }) =>
  withTransaction(async (session) => {
    const now = new Date();
    const afterMediaIds = media.map((item) => item._id);
    const job = await transitionJob(
      {
        jobId,
        from: JOB_STATUSES.CLAIMED,
        to: JOB_STATUSES.DONE,
        guard: activeClaimFilter({ volunteerId, now }),
        set: { completedAt: now, afterMediaIds },
        actorId: volunteerId,
      },
      session,
    );
    await attachMedia({ mediaIds: afterMediaIds, ownerId: volunteerId, attachedTo: job._id }, session);
    await resolveRequests({ requestIds: job.requestIds, actorId: volunteerId }, session);
    await releaseClaimSlot(volunteerId, session);
    return job;
  });

// As with reports, the database decides whether the photos are in use: the commit
// may have succeeded even though its reply was lost.
const recoverFailedCompletion = async ({ jobId, media, error }) => {
  let job;
  try {
    job = await Job.findById(jobId).lean();
  } catch {
    logger.error("Completion outcome could not be checked; its media was kept");
    throw error;
  }
  if (includesMedia(job?.afterMediaIds ?? [], media)) {
    return job;
  }
  await discardMedia(media);
  throw error;
};

const completeJob = async ({ jobId, volunteerId, photos }) => {
  // Refuse early, before uploading photos. saveCompletion checks again atomically.
  const job = await loadJob(jobId, null);
  if (!isHeldBy(job, volunteerId, new Date())) {
    throw invalidTransition();
  }

  const media = await storePhotos({ ownerId: volunteerId, purpose: MEDIA_PURPOSES.AFTER, buffers: photos });
  let completed;
  try {
    completed = await saveCompletion({ jobId, volunteerId, media });
  } catch (error) {
    completed = await recoverFailedCompletion({ jobId, media, error });
  }
  return getJobSummary(completed, volunteerId);
};

module.exports = { claimJob, completeJob, releaseJob };
