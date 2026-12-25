const { z } = require("zod");
const { latSchema, lngSchema } = require("../../common/validation/geo.schemas");
const { paginationQuery } = require("../../common/validation/pagination.schemas");
const { recyclablesSchema } = require("../ai/recyclable.schemas");
const { CATEGORIES, MAX_DESCRIPTION_LENGTH, REQUEST_TYPES } = require("./request.constants");

const MAX_ADDRESS_LENGTH = 200;

// Multipart fields are text, so the list arrives as a JSON string.
const recyclablesField = z
  .string()
  .transform((value, context) => {
    try {
      return JSON.parse(value);
    } catch {
      context.addIssue({ code: "custom", message: "Must be valid JSON" });
      return z.NEVER;
    }
  })
  .pipe(recyclablesSchema);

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
  recyclables: recyclablesField.optional(),
});

const duplicatesQuerySchema = z.object({
  lat: latSchema,
  lng: lngSchema,
  category: z.enum(Object.values(CATEGORIES)),
});

const listQuerySchema = z.object(paginationQuery);

module.exports = { createReportBodySchema, duplicatesQuerySchema, listQuerySchema };
