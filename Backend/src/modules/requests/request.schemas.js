const { z } = require("zod");
const { latSchema, lngSchema } = require("../../common/validation/geo.schemas");
const { paginationQuery } = require("../../common/validation/pagination.schemas");
const { CATEGORIES, MAX_DESCRIPTION_LENGTH, REQUEST_TYPES } = require("./request.constants");

const MAX_ADDRESS_LENGTH = 200;

// Unknown fields (citizenId, status, jobId, ...) are dropped by z.object().
const createReportBodySchema = z.object({
  type: z.literal(REQUEST_TYPES.GARBAGE_REPORT),
  category: z.enum(Object.values(CATEGORIES)),
  description: z.string().trim().min(1).max(MAX_DESCRIPTION_LENGTH),
  address: z
    .string()
    .trim()
    .max(MAX_ADDRESS_LENGTH)
    .transform((value) => value || undefined)
    .optional(),
  lat: latSchema,
  lng: lngSchema,
  clientRequestId: z.uuid().toLowerCase(),
});

const listQuerySchema = z.object(paginationQuery);

const requestParamsSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, "Must be a valid id") });

module.exports = { createReportBodySchema, listQuerySchema, requestParamsSchema };
