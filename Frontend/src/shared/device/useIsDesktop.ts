import { useSyncExternalStore } from 'react';

const query = () => window.matchMedia('(min-width: 1024px)');

function subscribe(listener: () => void): () => void {
  const list = query();
  list.addEventListener('change', listener);
  return () => list.removeEventListener('change', listener);
}

/** For parts that exist only once, such as the navigation. Spacing uses CSS breakpoints. */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(subscribe, () => query().matches);
}
