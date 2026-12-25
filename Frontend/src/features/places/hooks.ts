import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { nextPage } from '@/shared/api/pages';
import { heatKeys, mapKeys, placeKeys } from '@/shared/api/queryKeys';
import { createPlace, deletePlace, listPlaces, updatePlace, type PlaceInput } from './api';
import type { PlaceType } from './schemas';

export function useAdminPlaces(type: PlaceType | undefined) {
  return useInfiniteQuery({
    queryKey: placeKeys.admin(type),
    queryFn: ({ pageParam, signal }) => listPlaces({ type, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: nextPage,
  });
}

/** Places also show up in the heat answer and on the public map. */
function usePlaceChange<Input, Result>(change: (input: Input) => Promise<Result>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSettled: () => {
      for (const queryKey of [placeKeys.all, heatKeys.all, mapKeys.all]) {
        void queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}

export const useSavePlace = () =>
  usePlaceChange(({ id, input }: { id: string | null; input: PlaceInput }) =>
    id ? updatePlace(id, input) : createPlace(input),
  );
export const useSetPlaceActive = () =>
  usePlaceChange(({ id, isActive }: { id: string; isActive: boolean }) =>
    updatePlace(id, { isActive }),
  );
export const useDeletePlace = () => usePlaceChange((id: string) => deletePlace(id));
