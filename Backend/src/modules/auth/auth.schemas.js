const { z } = require("zod");
const { DEFAULT_LANGUAGE, USER_LANGUAGES } = require("../users/user.constants");
const { MAX_PASSWORD_BYTES, fitsBcrypt } = require("./password.service");

const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());

// Unknown keys such as `role`, `status` or `teamId` are dropped by z.object().
const registerBodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: emailSchema,
  password: z
    .string()
    .min(8)
    .refine(fitsBcrypt, `Password must be at most ${MAX_PASSWORD_BYTES} bytes`),
  language: z.enum(USER_LANGUAGES).default(DEFAULT_LANGUAGE),
});

module.exports = { registerBodySchema };
