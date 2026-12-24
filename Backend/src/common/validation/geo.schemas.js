const { z } = require("zod");

// Form and query values arrive as text. Number("") is 0, so blanks are refused first.
const numericText = z
  .string()
  .trim()
  .regex(/^-?\d+(\.\d+)?$/, "Must be a number")
  .transform(Number);

const latSchema = numericText.pipe(z.number().min(-90).max(90));
const lngSchema = numericText.pipe(z.number().min(-180).max(180));

module.exports = { numericText, latSchema, lngSchema };
