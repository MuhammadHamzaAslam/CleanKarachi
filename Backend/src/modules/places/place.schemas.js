const { z } = require("zod");
const { nearbyQuery } = require("../../common/validation/geo.schemas");
const { paginationQuery } = require("../../common/validation/pagination.schemas");
const { HEAT_RELIEF_TYPES } = require("./place.constants");

const nearbyPlacesQuerySchema = z.object({
  ...nearbyQuery,
  ...paginationQuery,
  type: z.enum(HEAT_RELIEF_TYPES).optional(),
});

module.exports = { nearbyPlacesQuerySchema };
