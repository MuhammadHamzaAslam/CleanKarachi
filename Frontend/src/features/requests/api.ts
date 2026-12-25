import { z } from 'zod';
import { apiClient } from '@/shared/api/client';
import { parseData, parsePage, type Page } from '@/shared/api/parse';
import type { Recyclable } from '@/shared/domain/recyclable';
import type { Category, LatLng } from '@/shared/domain/schemas';
import {
  createdReportSchema,
  duplicateSchema,
  reportDetailSchema,
  reportListItemSchema,
  type CreatedReport,
  type Duplicate,
  type ReportDetail,
  type ReportListItem,
} from './schemas';

export type CreateReportInput = {
  clientRequestId: string;
  photos: File[];
  location: LatLng;
  address: string;
  category: Category;
  description: string;
  /** The AI suggestion, if the user asked for one. */
  recyclables: Recyclable[] | null;
};

export async function createReport(input: CreateReportInput): Promise<CreatedReport> {
  const form = new FormData();
  form.set('type', 'GARBAGE_REPORT');
  form.set('category', input.category);
  form.set('description', input.description);
  form.set('lat', input.location.lat.toFixed(6));
  form.set('lng', input.location.lng.toFixed(6));
  form.set('clientRequestId', input.clientRequestId);
  if (input.recyclables?.length) form.set('recyclables', JSON.stringify(input.recyclables));
  if (input.address) form.set('address', input.address);
  input.photos.forEach((photo) => form.append('photos', photo, photo.name));
  return parseData(createdReportSchema, await apiClient.upload('/requests', form));
}

export async function listMyReports(
  query: { page: number; limit: number },
  signal: AbortSignal,
): Promise<Page<ReportListItem>> {
  return parsePage(
    z.array(reportListItemSchema),
    await apiClient.get('/requests/mine', { query, signal }),
  );
}

export async function getReport(id: string, signal: AbortSignal): Promise<ReportDetail> {
  return parseData(
    reportDetailSchema,
    await apiClient.get(`/requests/${encodeURIComponent(id)}`, { signal }),
  );
}

export async function listDuplicates(
  query: { lat: number; lng: number; category: Category },
  signal: AbortSignal,
): Promise<Duplicate[]> {
  return parseData(
    z.array(duplicateSchema),
    await apiClient.get('/requests/duplicates', { query, signal }),
  );
}
