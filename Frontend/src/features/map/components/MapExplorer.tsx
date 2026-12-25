import { useState } from 'react';
import { useErrorText } from '@/shared/api/useErrorText';
import { useLastLocation } from '@/shared/device/lastLocation';
import { useT } from '@/shared/i18n';
import { CITY_CENTER, CITY_RADIUS_M } from '@/shared/map/areas';
import { LazyMap } from '@/shared/map/LazyMap';
import type { PinKind } from '@/shared/map/pins';
import { radiusZoom } from '@/shared/map/radius';
import { cn } from '@/shared/utils/format';
import { usePublicMap } from '../hooks';
import { LAYERS, type Layer, type MapPoint } from '../schemas';
import { PointDetails } from './PointDetails';
import { PointList } from './PointList';

const LAYER_DOTS: Record<Layer, string> = { JOB: 'bg-red', WATER: 'bg-sky', SHADE: 'bg-green' };

function pinKind(point: MapPoint): PinKind {
  if (point.kind === 'JOB') return point.status === 'OPEN' ? 'job' : 'claimed';
  return point.kind === 'WATER' ? 'water' : 'shade';
}

type MapExplorerProps = {
  /** Used once a place is chosen. Before that, the map shows the whole city. */
  radiusM?: number;
  /** Adds the points as a list, for keyboards and screen readers (Section 9.4). */
  withList?: boolean;
  className?: string;
};

/** Garbage, water and shade for everyone. Contains nothing about people. */
export function MapExplorer({ radiusM = 5000, withList = false, className }: MapExplorerProps) {
  const t = useT();
  const errorText = useErrorText();
  const location = useLastLocation();
  const [hidden, setHidden] = useState<Layer[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const center = location ?? CITY_CENTER;
  const searchRadius = location ? radiusM : CITY_RADIUS_M;
  const query = usePublicMap({ lat: center.lat, lng: center.lng, radiusM: searchRadius });
  const all = query.data ?? [];
  const points = all.filter((point) => !hidden.includes(point.kind));
  const selected = points.find((point) => point.id === selectedId);

  const nameOf = (point: MapPoint) =>
    point.kind === 'JOB' ? t(`category.${point.category}`) : point.name;

  return (
    <div className={cn('flex min-w-0 flex-col', className)}>
      <div
        role="group"
        aria-label={t('map.layers')}
        className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line px-3 py-2"
      >
        {LAYERS.map((layer) => {
          const shown = !hidden.includes(layer);
          return (
            <button
              key={layer}
              type="button"
              aria-pressed={shown}
              onClick={() =>
                setHidden(shown ? [...hidden, layer] : hidden.filter((item) => item !== layer))
              }
              className={cn(
                'inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[var(--radius-button)] px-2.5 text-sm font-semibold hover:bg-ice pointer-coarse:min-h-12',
                !shown && 'text-muted line-through opacity-60',
              )}
            >
              <span aria-hidden="true" className={cn('size-3 rounded-full', LAYER_DOTS[layer])} />
              {t(`mapLayer.${layer}`)}
              <span className="font-normal text-muted">
                {query.data ? all.filter(({ kind }) => kind === layer).length : null}
              </span>
            </button>
          );
        })}
        <p role="status" className="ml-auto px-2 text-sm text-muted">
          {query.isPending ? t('common.loading') : null}
          {query.isError ? errorText(query.error) : null}
          {query.data?.length === 0 ? t('map.empty') : null}
        </p>
      </div>
      <div
        className={cn(
          'grid min-h-0 flex-1',
          withList && 'lg:grid-cols-[minmax(0,1fr)_minmax(320px,380px)]',
        )}
      >
        <div className="relative flex min-h-80 min-w-0">
          <LazyMap
            bare
            wheelZoom={withList}
            className="h-full min-h-80 w-full flex-1"
            label={t('map.publicLabel')}
            center={center}
            zoom={location ? radiusZoom(searchRadius) : 11}
            me={location ?? undefined}
            selectedId={selectedId}
            onSelect={setSelectedId}
            pins={points.map((point) => ({
              id: point.id,
              position: point.location,
              label: nameOf(point),
              kind: pinKind(point),
            }))}
          />
          {selected ? (
            <PointDetails
              point={selected}
              name={nameOf(selected)}
              onClose={() => setSelectedId(undefined)}
            />
          ) : null}
        </div>
        {withList ? (
          <PointList
            points={points}
            nameOf={nameOf}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        ) : null}
      </div>
    </div>
  );
}
