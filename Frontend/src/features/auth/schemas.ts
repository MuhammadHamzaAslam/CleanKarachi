import { z } from 'zod';
import { languageSchema, roleSchema } from '@/shared/domain/schemas';

export const userSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: roleSchema,
  language: languageSchema,
});
/** CG-15. Each refresh token works once. */
export const tokenPairSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
export const sessionSchema = tokenPairSchema.extend({ user: userSchema });

export type User = z.infer<typeof userSchema>;
export type TokenPair = z.infer<typeof tokenPairSchema>;
export type Session = z.infer<typeof sessionSchema>;

// Messages are translation keys; the screens translate them.
const email = z.string().trim().toLowerCase().pipe(z.email('validation.email'));

export const loginFormSchema = z.object({
  email,
  password: z.string().min(1, 'validation.required'),
});

/** There is no role here: the backend makes every registration a CITIZEN. */
export const registerFormSchema = z.object({
  name: z.string().trim().min(2, 'validation.name').max(80, 'validation.name'),
  email,
  password: z
    .string()
    .min(8, 'validation.passwordShort')
    .refine((value) => new TextEncoder().encode(value).length <= 72, 'validation.passwordLong'),
  language: languageSchema,
});

export type LoginInput = z.infer<typeof loginFormSchema>;
export type RegisterInput = z.infer<typeof registerFormSchema>;
