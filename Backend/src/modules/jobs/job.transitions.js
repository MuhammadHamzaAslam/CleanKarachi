const { JOB_STATUSES: S } = require("./job.constants");

// Plan G2. Who may perform a transition is decided by the service that uses it.
const JOB_TRANSITIONS = Object.freeze({
  [S.OPEN]: [S.CLAIMED, S.ASSIGNED, S.CANCELLED],
  [S.CLAIMED]: [S.DONE, S.OPEN],
  [S.DONE]: [S.OPEN],
  [S.ASSIGNED]: [S.ACCEPTED, S.OPEN],
  [S.ACCEPTED]: [S.IN_PROGRESS],
  [S.IN_PROGRESS]: [S.AWAITING_VERIFICATION],
  [S.AWAITING_VERIFICATION]: [S.VERIFIED, S.REWORK],
  [S.REWORK]: [S.IN_PROGRESS],
  [S.VERIFIED]: [],
  [S.CANCELLED]: [],
});

const canTransition = (from, to) => JOB_TRANSITIONS[from]?.includes(to) ?? false;

module.exports = { canTransition };
