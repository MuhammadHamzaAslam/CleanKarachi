const { z } = require("zod");
const { nearbyQuery } = require("../../common/validation/geo.schemas");
const { paginationQuery } = require("../../common/validation/pagination.schemas");
const { JOB_STATUSES } = require("./job.constants");

const nearbyQuerySchema = z.object({
  ...nearbyQuery,
  ...paginationQuery,
});

const claimedQuerySchema = z.object({
  status: z.enum([JOB_STATUSES.CLAIMED, JOB_STATUSES.DONE]).default(JOB_STATUSES.CLAIMED),
  ...paginationQuery,
});

module.exports = { claimedQuerySchema, nearbyQuerySchema };
