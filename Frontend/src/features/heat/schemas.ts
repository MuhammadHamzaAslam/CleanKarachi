import { z } from 'zod';
import { latLngSchema } from '@/shared/domain/schemas';

export const PLACE_FILTERS = ['WATER', 'SHADE'] as const;
export const heatLevelSchema = z.enum(['NORMAL', 'CAUTION', 'DANGER', 'UNKNOWN']);

/** CG-10. */
export const nearbyPlaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(PLACE_FILTERS),
  address: z.string().optional(),
  location: latLngSchema,
  distanceM: z.number(),
  isDemo: z.boolean(),
});

export const heatSchema = z.object({
  level: heatLevelSchema,
  feelsLikeC: z.number().nullable(),
  simulated: z.boolean(),
  advice: z.array(z.string()),
  places: z.array(nearbyPlaceSchema),
});

export type HeatLevel = z.infer<typeof heatLevelSchema>;
export type NearbyPlace = z.infer<typeof nearbyPlaceSchema>;
export type PlaceFilter = (typeof PLACE_FILTERS)[number];
export type Heat = z.infer<typeof heatSchema>;
export type SimulatedLevel = Exclude<HeatLevel, 'UNKNOWN'>;
