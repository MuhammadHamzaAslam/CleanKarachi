import { z } from 'zod';
import {
  categorySchema,
  jobStatusSchema,
  latLngSchema,
  photoSchema,
} from '@/shared/domain/schemas';

/** CG-03 JobSummary. */
export const jobSchema = z.object({
  id: z.string(),
  status: jobStatusSchema,
  kind: z.enum(['GARBAGE_REPORT', 'PICKUP']),
  category: categorySchema,
  description: z.string(),
  address: z.string().optional(),
  location: latLngSchema,
  distanceM: z.number().optional(),
  photos: z.array(photoSchema),
  /** Sent only for finished jobs. */
  afterPhotos: z.array(photoSchema).optional(),
  completedAt: z.string().nullish(),
  claimable: z.boolean(),
  claimedByMe: z.boolean(),
  claimExpiresAt: z.string().nullable(),
  createdAt: z.string(),
});

export type Job = z.infer<typeof jobSchema>;
