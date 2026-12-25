import { z } from 'zod';
import type { UserLocation } from '@/shared/device/lastLocation';
import { latLngSchema } from '@/shared/domain/schemas';

export const PLACE_TYPES = ['WATER', 'SHADE', 'GARBAGE_POINT', 'DUSTBIN'] as const;
const placeTypeSchema = z.enum(PLACE_TYPES);

/** CG-16. */
export const adminPlaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: placeTypeSchema,
  address: z.string().optional(),
  location: latLngSchema,
  isActive: z.boolean(),
  isDemo: z.boolean(),
  updatedAt: z.string(),
});

/** Messages are translation keys. */
export const placeFormSchema = z.object({
  name: z.string().trim().min(1, 'validation.required').max(120, 'validation.placeName'),
  type: placeTypeSchema,
  location: z
    .custom<UserLocation | null>()
    .refine((value) => value !== null && value !== undefined, 'validation.location'),
  address: z.string().trim().max(200, 'validation.address'),
  isActive: z.boolean(),
  isDemo: z.boolean(),
});

export type PlaceType = z.infer<typeof placeTypeSchema>;
export type AdminPlace = z.infer<typeof adminPlaceSchema>;
export type PlaceFormValues = z.input<typeof placeFormSchema>;
