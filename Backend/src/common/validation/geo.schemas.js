const { z } = require("zod");

// Form and query values arrive as text. Number("") is 0, so blanks are refused first.
const numericText = z
  .string()
  .trim()
  .regex(/^-?\d+(\.\d+)?$/, "Must be a number")
  .transform(Number);

const latSchema = numericText.pipe(z.number().min(-90).max(90));
const lngSchema = numericText.pipe(z.number().min(-180).max(180));

const DEFAULT_RADIUS_M = 2000;
const MAX_RADIUS_M = 10_000;

// Shared by every "nearby" endpoint (CG-02).
const nearbyQuery = {
  lat: latSchema,
  lng: lngSchema,
  radiusM: numericText.pipe(z.number().min(1).max(MAX_RADIUS_M)).default(DEFAULT_RADIUS_M),
};

module.exports = { DEFAULT_RADIUS_M, nearbyQuery, numericText, latSchema, lngSchema };
