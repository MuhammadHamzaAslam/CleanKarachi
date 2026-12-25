import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { nextPage } from '@/shared/api/pages';
import { heatKeys, placeKeys } from '@/shared/api/queryKeys';
import { useLastLocation } from '@/shared/device/lastLocation';
import { CITY_CENTER } from '@/shared/map/areas';
import { roundCoord } from '@/shared/utils/format';
import { getHeat, listNearbyPlaces } from './api';
import type { PlaceFilter } from './schemas';
import { useSimulatedLevel } from './simulation';

// The server reuses a temperature for as long.
const HEAT_STALE_MS = 10 * 60_000;

/** Heat at the chosen place, or for the middle of the city until there is one. */
export function useHeat() {
  const location = useLastLocation();
  const simulate = useSimulatedLevel() ?? undefined;
  const { lat, lng } = location ?? CITY_CENTER;
  const params = { lat: roundCoord(lat), lng: roundCoord(lng), simulate };
  const query = useQuery({
    queryKey: heatKeys.at(params),
    queryFn: ({ signal }) => getHeat(params, signal),
    staleTime: HEAT_STALE_MS,
  });
  return { query, location };
}

export function useNearbyPlaces({
  lat,
  lng,
  radiusM,
  type,
}: {
  lat: number;
  lng: number;
  radiusM: number;
  type?: PlaceFilter | undefined;
}) {
  const params = { lat: roundCoord(lat), lng: roundCoord(lng), radiusM, type };
  return useInfiniteQuery({
    queryKey: placeKeys.nearby(params),
    queryFn: ({ pageParam, signal }) => listNearbyPlaces({ ...params, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });
}
