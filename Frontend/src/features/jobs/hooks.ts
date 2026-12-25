import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { nextPage } from '@/shared/api/pages';
import { jobKeys, mapKeys, requestKeys } from '@/shared/api/queryKeys';
import { roundCoord } from '@/shared/utils/format';
import {
  claimJob,
  completeJob,
  getJob,
  listClaimedJobs,
  listNearbyJobs,
  releaseJob,
  type ClaimedStatus,
  type NearbyQuery,
} from './api';
import type { Job } from './schemas';

export function useNearbyJobs({ lat, lng, radiusM }: NearbyQuery) {
  const params = { lat: roundCoord(lat), lng: roundCoord(lng), radiusM };
  return useInfiniteQuery({
    queryKey: jobKeys.nearby(params),
    queryFn: ({ pageParam, signal }) => listNearbyJobs({ ...params, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });
}

export function useClaimedJobs(status: ClaimedStatus) {
  return useInfiniteQuery({
    queryKey: jobKeys.claimed(status),
    queryFn: ({ pageParam, signal }) => listClaimedJobs({ status, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });
}

export function useJob(id: string) {
  return useQuery({
    queryKey: jobKeys.detail(id),
    queryFn: ({ signal }) => getJob(id, signal),
  });
}

/**
 * No optimistic updates: the server decides who won. Its answer is stored on success,
 * and a refusal reloads the job, because the screen was out of date.
 */
function useJobAction<Input = void>(id: string, action: (input: Input) => Promise<Job>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: (job) => queryClient.setQueryData(jobKeys.detail(id), job),
    onError: () => void queryClient.invalidateQueries({ queryKey: jobKeys.detail(id) }),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: jobKeys.nearbyAll });
      void queryClient.invalidateQueries({ queryKey: jobKeys.claimedAll });
      void queryClient.invalidateQueries({ queryKey: mapKeys.all });
      // The viewer may also be the reporter, whose screens show the job's progress.
      void queryClient.invalidateQueries({ queryKey: requestKeys.all });
    },
  });
}

export const useClaimJob = (id: string) => useJobAction(id, () => claimJob(id));
export const useReleaseJob = (id: string) => useJobAction(id, () => releaseJob(id));
export const useCompleteJob = (id: string) =>
  useJobAction(id, (photos: File[]) => completeJob(id, photos));
