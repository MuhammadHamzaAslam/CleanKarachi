import { z } from 'zod';

/** Values owned by the backend plan (Parts B, F and G). */
export const roleSchema = z.enum(['CITIZEN', 'TEAM_HEAD', 'SUPERVISOR', 'ADMIN']);
export const languageSchema = z.enum(['en', 'roman-ur']);
export const categorySchema = z.enum([
  'HOUSEHOLD',
  'CONSTRUCTION',
  'ORGANIC',
  'RECYCLABLE',
  'HAZARDOUS',
  'OTHER',
]);
export const requestStatusSchema = z.enum(['SUBMITTED', 'APPROVED', 'REJECTED', 'RESOLVED']);
export const jobStatusSchema = z.enum([
  'OPEN',
  'CLAIMED',
  'DONE',
  'ASSIGNED',
  'ACCEPTED',
  'IN_PROGRESS',
  'AWAITING_VERIFICATION',
  'REWORK',
  'VERIFIED',
  'CANCELLED',
]);
export const latLngSchema = z.object({ lat: z.number(), lng: z.number() });
export const photoSchema = z.object({ url: z.url({ protocol: /^https?$/ }) });

export type Role = z.infer<typeof roleSchema>;
export type Category = z.infer<typeof categorySchema>;
export type RequestStatus = z.infer<typeof requestStatusSchema>;
export type JobStatus = z.infer<typeof jobStatusSchema>;
export type LatLng = z.infer<typeof latLngSchema>;
export type Photo = z.infer<typeof photoSchema>;

export const CATEGORIES = categorySchema.options;
