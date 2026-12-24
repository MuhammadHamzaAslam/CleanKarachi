import { QueryClient } from '@tanstack/react-query';
import { isRetriableError } from './errors';

/**
 * Query defaults. Plan: Section 7.6, 7.8.
 * GET retries only on network errors and 5xx (max 2). 4xx never retries.
 * Mutations never retry automatically; the user taps retry.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        retry: (failureCount, error) => isRetriableError(error) && failureCount < 2,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export const queryClient = createQueryClient();
