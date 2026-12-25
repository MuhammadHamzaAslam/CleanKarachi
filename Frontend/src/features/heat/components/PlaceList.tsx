import { Droplets, Navigation, Trees } from 'lucide-react';
import { directionsUrl } from '@/shared/device/directions';
import { useT } from '@/shared/i18n';
import { DemoTag } from '@/shared/ui';
import { cn, formatDistance } from '@/shared/utils/format';
import type { NearbyPlace } from '../schemas';

type PlaceListProps = {
  places: NearbyPlace[];
  /** Distances mean nothing until the user has chosen a place. */
  showDistance: boolean;
  selectedId?: string | undefined;
  onSelect?: (id: string) => void;
};

/** In the server's order, nearest first. */
export function PlaceList({ places, showDistance, selectedId, onSelect }: PlaceListProps) {
  const t = useT();
  return (
    <ul className="divide-y divide-line">
      {places.map((place) => {
        const Icon = place.type === 'WATER' ? Droplets : Trees;
        const selected = place.id === selectedId;
        const text = (
          <>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-semibold">{place.name}</span>
              {place.isDemo ? <DemoTag /> : null}
            </span>
            <span className="text-sm text-muted">
              {[
                showDistance ? formatDistance(place.distanceM) : null,
                t(`placeType.${place.type}`),
                place.address,
              ]
                .filter(Boolean)
                .join(', ')}
            </span>
          </>
        );
        return (
          <li
            key={place.id}
            className={cn('flex items-center gap-3 px-4 py-3 lg:px-5', selected && 'bg-sky-soft')}
          >
            <span
              className={cn(
                'inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white',
                place.type === 'WATER' ? 'bg-sky' : 'bg-green',
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>
            {onSelect ? (
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(place.id)}
                className="flex min-h-11 min-w-0 flex-1 cursor-pointer flex-col items-start justify-center text-left"
              >
                {text}
              </button>
            ) : (
              <span className="flex min-w-0 flex-1 flex-col">{text}</span>
            )}
            <a
              href={directionsUrl(place.location)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('location.directionsTo', { place: place.name })}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-button)] text-green hover:bg-green-soft"
            >
              <Navigation className="size-5" aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
