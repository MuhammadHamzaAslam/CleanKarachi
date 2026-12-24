const { HISTORY_ENTITIES } = require("../history/history.model");
const { recordHistory } = require("../history/history.service");
const { REQUEST_STATUSES } = require("./request.constants");
const { Request } = require("./request.model");

// Plan G1: only these may become RESOLVED. A rejected request stays rejected.
const RESOLVABLE = [REQUEST_STATUSES.SUBMITTED, REQUEST_STATUSES.APPROVED];

// Resolves a finished job's requests inside the transaction that finishes it.
const resolveRequests = async ({ requestIds, actorId }, session) => {
  const filter = { _id: { $in: requestIds }, status: { $in: RESOLVABLE } };
  const requests = await Request.find(filter, { status: 1 }).session(session).lean();
  if (requests.length === 0) {
    return;
  }

  await Request.updateMany(filter, { status: REQUEST_STATUSES.RESOLVED }, { session });
  await recordHistory(
    requests.map((request) => ({
      entityType: HISTORY_ENTITIES.REQUEST,
      entityId: request._id,
      from: request.status,
      to: REQUEST_STATUSES.RESOLVED,
      actorId,
    })),
    session,
  );
};

module.exports = { resolveRequests };
