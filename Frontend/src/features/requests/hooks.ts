import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { nextPage } from '@/shared/api/pages';
import { jobKeys, mapKeys, requestKeys } from '@/shared/api/queryKeys';
import type { Category, LatLng } from '@/shared/domain/schemas';
import { roundCoord } from '@/shared/utils/format';
import { createReport, getReport, listDuplicates, listMyReports } from './api';

const POLL_MS = 30_000;

export function useMyReports(limit = 20) {
  return useInfiniteQuery({
    queryKey: requestKeys.mine(limit),
    queryFn: ({ pageParam, signal }) => listMyReports({ page: pageParam, limit }, signal),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });
}

/** Keeps checking until the report is final (Section 7.6). */
export function useReport(id: string) {
  return useQuery({
    queryKey: requestKeys.detail(id),
    queryFn: ({ signal }) => getReport(id, signal),
    refetchInterval: ({ state }) => {
      const status = state.data?.status;
      return status === 'SUBMITTED' || status === 'APPROVED' ? POLL_MS : false;
    },
  });
}

/** Section 9.2. Only a hint, so it never retries and its errors are ignored. */
export function useDuplicates(location: LatLng | null, category: Category | null) {
  const params = {
    lat: roundCoord(location?.lat ?? 0),
    lng: roundCoord(location?.lng ?? 0),
    category: category ?? 'OTHER',
  } as const;
  return useQuery({
    queryKey: requestKeys.duplicates(params),
    queryFn: ({ signal }) => listDuplicates(params, signal),
    enabled: location !== null && category !== null,
    retry: false,
  });
}

export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReport,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: requestKeys.all });
      void queryClient.invalidateQueries({ queryKey: jobKeys.nearbyAll });
      void queryClient.invalidateQueries({ queryKey: mapKeys.all });
    },
  });
}
