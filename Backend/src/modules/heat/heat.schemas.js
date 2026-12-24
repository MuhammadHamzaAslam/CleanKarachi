const { z } = require("zod");
const { latSchema, lngSchema } = require("../../common/validation/geo.schemas");
const { SIMULATED_FEELS_LIKE_C } = require("./heat.rules");

const heatQuerySchema = z.object({
  lat: latSchema,
  lng: lngSchema,
  simulate: z.enum(Object.keys(SIMULATED_FEELS_LIKE_C)).optional(),
});

module.exports = { heatQuerySchema };
