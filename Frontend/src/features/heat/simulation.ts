import { useSyncExternalStore } from 'react';
import type { SimulatedLevel } from './schemas';

/** The demo level chosen by the presenter. Every heat view shows the same one (F-HEAT-03). */
let current: SimulatedLevel | null = null;
const listeners = new Set<() => void>();

export function setSimulatedLevel(level: SimulatedLevel | null): void {
  current = level;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSimulatedLevel(): SimulatedLevel | null {
  return useSyncExternalStore(subscribe, () => current);
}
