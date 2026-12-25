const { z } = require("zod");
const { paginationQuery } = require("../../common/validation/pagination.schemas");
const { PLACE_TYPES } = require("./place.constants");

const typeSchema = z.enum(Object.values(PLACE_TYPES));

// Unknown keys (_id, createdAt, ...) are dropped by z.object().
const fields = {
  name: z.string().trim().min(1).max(120),
  type: typeSchema,
  location: z.object({ lng: z.number().min(-180).max(180), lat: z.number().min(-90).max(90) }),
  // "" and null both mean "no address".
  address: z.string().trim().max(200).nullable().optional(),
  isActive: z.boolean().optional(),
  isDemo: z.boolean().optional(),
};

const createPlaceBodySchema = z.object(fields);

const updatePlaceBodySchema = z
  .object(fields)
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, "Send at least one field to change");

const adminPlacesQuerySchema = z.object({ ...paginationQuery, type: typeSchema.optional() });

module.exports = { adminPlacesQuerySchema, createPlaceBodySchema, updatePlaceBodySchema };
