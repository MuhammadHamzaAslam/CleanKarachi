import { env } from './env';

/**
 * Feature flags. P1 is on unless VITE_FEATURE_P1=false.
 * P2 routes must not be registered at all while the flag is off (Section 10).
 */
export const flags = {
  demoControls: env.demoControls,
  p1: env.featureP1,
  p2: env.featureP2,
} as const;
