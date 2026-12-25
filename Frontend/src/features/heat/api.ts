import { z } from 'zod';
import { apiClient } from '@/shared/api/client';
import { parseData, parsePage, type Page } from '@/shared/api/parse';
import {
  heatSchema,
  nearbyPlaceSchema,
  type Heat,
  type NearbyPlace,
  type PlaceFilter,
  type SimulatedLevel,
} from './schemas';

export async function getHeat(
  query: { lat: number; lng: number; simulate?: SimulatedLevel | undefined },
  signal: AbortSignal,
): Promise<Heat> {
  return parseData(heatSchema, await apiClient.get('/heat', { query, signal }));
}

export async function listNearbyPlaces(
  query: {
    lat: number;
    lng: number;
    radiusM: number;
    type?: PlaceFilter | undefined;
    page: number;
  },
  signal: AbortSignal,
): Promise<Page<NearbyPlace>> {
  return parsePage(
    z.array(nearbyPlaceSchema),
    await apiClient.get('/places/nearby', { query, signal }),
  );
}
