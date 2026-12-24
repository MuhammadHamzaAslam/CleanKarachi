import { z } from 'zod';
import { apiClient } from '@/shared/api/client';
import { parseData, parsePage, type Page } from '@/shared/api/parse';
import { jobSchema, type Job } from './schemas';

const jobPath = (id: string) => `/jobs/${encodeURIComponent(id)}`;

export type NearbyQuery = { lat: number; lng: number; radiusM: number };
export type ClaimedStatus = 'CLAIMED' | 'DONE';

export async function listNearbyJobs(
  query: NearbyQuery & { page: number },
  signal: AbortSignal,
): Promise<Page<Job>> {
  return parsePage(z.array(jobSchema), await apiClient.get('/jobs/nearby', { query, signal }));
}

export async function listClaimedJobs(
  query: { status: ClaimedStatus; page: number },
  signal: AbortSignal,
): Promise<Page<Job>> {
  return parsePage(z.array(jobSchema), await apiClient.get('/jobs/claimed', { query, signal }));
}

export async function getJob(id: string, signal: AbortSignal): Promise<Job> {
  return parseData(jobSchema, await apiClient.get(jobPath(id), { signal }));
}

export async function claimJob(id: string): Promise<Job> {
  return parseData(jobSchema, await apiClient.post(`${jobPath(id)}/claim`));
}

export async function releaseJob(id: string): Promise<Job> {
  return parseData(jobSchema, await apiClient.post(`${jobPath(id)}/release`));
}

export async function completeJob(id: string, photos: File[]): Promise<Job> {
  const form = new FormData();
  photos.forEach((photo) => form.append('photos', photo, photo.name));
  return parseData(jobSchema, await apiClient.upload(`${jobPath(id)}/done`, form));
}
