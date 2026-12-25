import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import { parseData } from '@/shared/api/parse';
import { mapKeys } from '@/shared/api/queryKeys';
import { roundCoord } from '@/shared/utils/format';
import { publicMapSchema } from './schemas';

export function usePublicMap({ lat, lng, radiusM }: { lat: number; lng: number; radiusM: number }) {
  const query = { lat: roundCoord(lat), lng: roundCoord(lng), radiusM };
  return useQuery({
    queryKey: mapKeys.public(query),
    queryFn: async ({ signal }) =>
      parseData(publicMapSchema, await apiClient.get('/map/public', { query, signal })).points,
  });
}
