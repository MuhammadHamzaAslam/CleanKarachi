import { z } from 'zod';
import { apiClient } from '@/shared/api/client';
import { parseData, parsePage, type Page } from '@/shared/api/parse';
import type { LatLng } from '@/shared/domain/schemas';
import { adminPlaceSchema, type AdminPlace, type PlaceType } from './schemas';

const PATH = '/admin/places';
const placePath = (id: string) => `${PATH}/${encodeURIComponent(id)}`;

export type PlaceInput = {
  name: string;
  type: PlaceType;
  location: LatLng;
  /** An empty address removes it. */
  address: string;
  isActive: boolean;
  isDemo: boolean;
};

export async function listPlaces(
  query: { type?: PlaceType | undefined; page: number },
  signal: AbortSignal,
): Promise<Page<AdminPlace>> {
  return parsePage(z.array(adminPlaceSchema), await apiClient.get(PATH, { query, signal }));
}

export async function createPlace(input: PlaceInput): Promise<AdminPlace> {
  return parseData(adminPlaceSchema, await apiClient.post(PATH, input));
}

export async function updatePlace(id: string, changes: Partial<PlaceInput>): Promise<AdminPlace> {
  return parseData(adminPlaceSchema, await apiClient.patch(placePath(id), changes));
}

export async function deletePlace(id: string): Promise<void> {
  await apiClient.delete(placePath(id));
}
