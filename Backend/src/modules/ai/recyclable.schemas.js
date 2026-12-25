const { z } = require("zod");

// Frozen here, as CG-12 asks the backend to do.
const MATERIALS = Object.freeze(["PLASTIC", "PAPER", "GLASS", "METAL", "ORGANIC", "OTHER"]);
const MAX_RECYCLABLES = 20; // CG-12.

const recyclableItemSchema = z.object({
  name: z.string().trim().min(1).max(60),
  material: z.enum(MATERIALS),
  recyclable: z.boolean(),
  tip: z.string().trim().min(1).max(200),
});

// Used for the AI's answer and for the suggestion a client sends with a report.
const recyclablesSchema = z.array(recyclableItemSchema).max(MAX_RECYCLABLES);

module.exports = { MATERIALS, MAX_RECYCLABLES, recyclableItemSchema, recyclablesSchema };
