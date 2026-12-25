import { z } from 'zod';

/**
 * Public build-time configuration. Every VITE_* value ships to the browser,
 * so never put secrets (Gemini, Cloudinary, JWT keys) here.
 */
const envSchema = z.object({
  VITE_API_BASE_URL: z
    .string()
    .url('VITE_API_BASE_URL must be a full URL, for example http://localhost:4000/api/v1')
    .default('http://localhost:4000/api/v1'),
  VITE_DEMO_CONTROLS: z.enum(['true', 'false']).default('false'),
  /** On since the backend finished SK-7. */
  VITE_FEATURE_P1: z.enum(['true', 'false']).default('true'),
  VITE_FEATURE_P2: z.enum(['true', 'false']).default('false'),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  const messages = parsed.error.issues
    .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${messages}`);
}

const raw = parsed.data;

export const env = {
  apiBaseUrl: raw.VITE_API_BASE_URL.replace(/\/+$/, ''),
  demoControls: raw.VITE_DEMO_CONTROLS === 'true',
  featureP1: raw.VITE_FEATURE_P1 === 'true',
  featureP2: raw.VITE_FEATURE_P2 === 'true',
} as const;

export type Env = typeof env;
