import { z } from 'zod';
import type { UserLocation } from '@/shared/device/lastLocation';
import { recyclableSchema } from '@/shared/domain/recyclable';
import {
  categorySchema,
  jobStatusSchema,
  latLngSchema,
  photoSchema,
  requestStatusSchema,
} from '@/shared/domain/schemas';

export const MAX_DESCRIPTION = 500;
const MAX_ADDRESS = 200;

export const createdReportSchema = z.object({
  requestId: z.string(),
  jobId: z.string(),
  status: requestStatusSchema,
});

export const reportListItemSchema = z.object({
  id: z.string(),
  category: categorySchema,
  address: z.string().optional(),
  status: requestStatusSchema,
  photos: z.array(photoSchema),
  job: z.object({ status: jobStatusSchema }).nullable(),
  createdAt: z.string(),
});

export const reportDetailSchema = z.object({
  id: z.string(),
  category: categorySchema,
  description: z.string(),
  address: z.string().optional(),
  location: latLngSchema,
  status: requestStatusSchema,
  photos: z.array(photoSchema),
  recyclables: z.array(recyclableSchema).default([]),
  rejectionReason: z.string().nullable(),
  createdAt: z.string(),
  job: z
    .object({
      id: z.string(),
      status: jobStatusSchema,
      claimedAt: z.string().nullable(),
      completedAt: z.string().nullable(),
      afterPhotos: z.array(photoSchema),
    })
    .nullable(),
});

/** CG-13. */
export const duplicateSchema = z.object({
  jobId: z.string(),
  category: categorySchema,
  distanceM: z.number(),
  createdAt: z.string(),
  status: jobStatusSchema,
  photoUrl: z.string().optional(),
});

export type Duplicate = z.infer<typeof duplicateSchema>;
export type CreatedReport = z.infer<typeof createdReportSchema>;
export type ReportListItem = z.infer<typeof reportListItemSchema>;
export type ReportDetail = z.infer<typeof reportDetailSchema>;

/** Messages are translation keys. */
export const reportFormSchema = z.object({
  photos: z.array(z.instanceof(File)).min(1, 'validation.photo').max(3, 'validation.photo'),
  location: z
    .custom<UserLocation | null>()
    .refine((value) => value !== null && value !== undefined, 'validation.location'),
  address: z.string().trim().max(MAX_ADDRESS, 'validation.address'),
  category: categorySchema.nullable().refine((value) => value !== null, 'validation.category'),
  description: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .max(MAX_DESCRIPTION, 'validation.description'),
});

export type ReportFormValues = z.input<typeof reportFormSchema>;
