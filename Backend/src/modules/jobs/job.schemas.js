const { z } = require("zod");
const { latSchema, lngSchema, numericText } = require("../../common/validation/geo.schemas");
const { paginationQuery } = require("../../common/validation/pagination.schemas");
const { JOB_STATUSES } = require("./job.constants");

const DEFAULT_RADIUS_M = 2000;
const MAX_RADIUS_M = 10_000;

const nearbyQuerySchema = z.object({
  lat: latSchema,
  lng: lngSchema,
  radiusM: numericText.pipe(z.number().min(1).max(MAX_RADIUS_M)).default(DEFAULT_RADIUS_M),
  ...paginationQuery,
});

const claimedQuerySchema = z.object({
  status: z.enum([JOB_STATUSES.CLAIMED, JOB_STATUSES.DONE]).default(JOB_STATUSES.CLAIMED),
  ...paginationQuery,
});

module.exports = { claimedQuerySchema, nearbyQuerySchema };
