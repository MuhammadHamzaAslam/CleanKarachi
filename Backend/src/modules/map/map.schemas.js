const { z } = require("zod");
const { nearbyQuery } = require("../../common/validation/geo.schemas");

const publicMapQuerySchema = z.object(nearbyQuery);

module.exports = { publicMapQuerySchema };
