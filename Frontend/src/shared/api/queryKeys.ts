/**
 * All query keys (Section 7.5). They live here because reports and jobs
 * invalidate each other, and features must not import one another.
 */
export const authKeys = { me: ['auth', 'me'] as const };

export const requestKeys = {
  all: ['requests'] as const,
  mine: (limit: number) => ['requests', 'mine', limit] as const,
  detail: (id: string) => ['requests', 'detail', id] as const,
  duplicates: (params: { lat: number; lng: number; category: string }) =>
    ['requests', 'duplicates', params] as const,
};

export const jobKeys = {
  nearbyAll: ['jobs', 'nearby'] as const,
  nearby: (params: { lat: number; lng: number; radiusM: number }) =>
    ['jobs', 'nearby', params] as const,
  claimedAll: ['jobs', 'claimed'] as const,
  claimed: (status: 'CLAIMED' | 'DONE') => ['jobs', 'claimed', status] as const,
  detail: (id: string) => ['jobs', 'detail', id] as const,
};

type Area = { lat: number; lng: number; radiusM?: number };

export const heatKeys = {
  all: ['heat'] as const,
  at: (params: Area & { simulate?: string | undefined }) => ['heat', params] as const,
};

export const placeKeys = {
  all: ['places'] as const,
  nearby: (params: Area & { type?: string | undefined }) => ['places', 'nearby', params] as const,
  admin: (type?: string) => ['places', 'admin', type ?? 'all'] as const,
};

export const mapKeys = {
  all: ['map'] as const,
  public: (params: Area) => ['map', 'public', params] as const,
};
