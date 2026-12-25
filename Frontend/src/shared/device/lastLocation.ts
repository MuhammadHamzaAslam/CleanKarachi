import { useSyncExternalStore } from 'react';

export type UserLocation = {
  lat: number;
  lng: number;
  accuracyM?: number;
  /** Set when an area was chosen by name instead of a position. */
  area?: string;
};

/** Kept in memory only, never in storage or the page URL (Section 4.5). */
let current: UserLocation | null = null;
const listeners = new Set<() => void>();

export function setLastLocation(location: UserLocation | null): void {
  current = location;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLastLocation(): UserLocation | null {
  return useSyncExternalStore(subscribe, () => current);
}
