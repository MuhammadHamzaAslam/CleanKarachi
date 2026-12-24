import { Component, lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n';
import type { BaseMapProps } from './BaseMap';

const BaseMap = lazy(() => import('./BaseMap'));

/** A map that fails to load must not take the screen down with it. */
class MapBoundary extends Component<{ fallback: ReactNode; children: ReactNode }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Loads Leaflet in its own chunk, only when a map is shown. */
export function LazyMap(props: BaseMapProps) {
  const t = useT();
  const placeholder = (text: string) => (
    <div
      role="status"
      className={`flex items-center justify-center rounded-[var(--radius-card)] border border-line bg-line/40 p-4 text-center text-sm text-muted ${props.className ?? 'h-64'}`}
    >
      {text}
    </div>
  );
  return (
    <MapBoundary fallback={placeholder(t('map.failed'))}>
      <Suspense fallback={placeholder(t('map.loading'))}>
        <BaseMap {...props} />
      </Suspense>
    </MapBoundary>
  );
}
