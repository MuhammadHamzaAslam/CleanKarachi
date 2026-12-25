const { z } = require("zod");

const idParamsSchema = z.object({ id: z.string().regex(/^[a-fA-F\d]{24}$/, "Must be a valid id") });

module.exports = { idParamsSchema };
