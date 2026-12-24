const { z } = require("zod");

const idParamsSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, "Must be a valid id") });

module.exports = { idParamsSchema };
