import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { nextPage } from '@/shared/api/pages';
import { jobKeys, requestKeys } from '@/shared/api/queryKeys';
import { createReport, getReport, listMyReports } from './api';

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

export function useCreateReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createReport,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: requestKeys.all });
      void queryClient.invalidateQueries({ queryKey: jobKeys.nearbyAll });
    },
  });
}
