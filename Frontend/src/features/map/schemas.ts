import { z } from 'zod';
import { categorySchema, jobStatusSchema, latLngSchema } from '@/shared/domain/schemas';

/** CG-14. */
const jobPoint = z.object({
  id: z.string(),
  kind: z.literal('JOB'),
  location: latLngSchema,
  status: jobStatusSchema,
  category: categorySchema,
});
const placePoint = z.object({
  id: z.string(),
  kind: z.enum(['WATER', 'SHADE']),
  location: latLngSchema,
  name: z.string(),
  isDemo: z.boolean(),
});
export const publicMapSchema = z.object({
  points: z.array(z.discriminatedUnion('kind', [jobPoint, placePoint])),
});

export type MapPoint = z.infer<typeof publicMapSchema>['points'][number];
export const LAYERS = ['JOB', 'WATER', 'SHADE'] as const;
export type Layer = (typeof LAYERS)[number];
