import { Pencil, Trash2 } from 'lucide-react';
import { useT } from '@/shared/i18n';
import { DemoTag } from '@/shared/ui';
import { cn } from '@/shared/utils/format';
import type { AdminPlace } from '../schemas';

type PlacesTableProps = {
  places: AdminPlace[];
  selectedId: string | undefined;
  busyId: string | undefined;
  onSelect: (id: string) => void;
  onEdit: (place: AdminPlace) => void;
  onToggle: (place: AdminPlace) => void;
  onDelete: (place: AdminPlace) => void;
};

const ICON_BUTTON =
  'inline-flex size-10 cursor-pointer items-center justify-center rounded-[var(--radius-button)] hover:bg-ice pointer-coarse:size-12';

export function PlacesTable({
  places,
  selectedId,
  busyId,
  onSelect,
  onEdit,
  onToggle,
  onDelete,
}: PlacesTableProps) {
  const t = useT();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left">
        <thead className="bg-ice text-sm text-muted">
          <tr>
            <th scope="col" className="px-5 py-2.5 font-semibold">
              {t('places.name')}
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              {t('places.type')}
            </th>
            <th scope="col" className="px-3 py-2.5 font-semibold">
              {t('places.status')}
            </th>
            <th scope="col" className="px-5 py-2.5 text-right font-semibold">
              {t('places.actions')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {places.map((place) => (
            <tr key={place.id} className={cn(place.id === selectedId && 'bg-sky-soft')}>
              <td className="max-w-72 px-5 py-2.5">
                <button
                  type="button"
                  onClick={() => onSelect(place.id)}
                  className="block w-full cursor-pointer truncate text-left font-semibold hover:underline"
                >
                  {place.name}
                </button>
                <span className="block truncate text-sm text-muted">{place.address}</span>
              </td>
              <td className="px-3 py-2.5">{t(`placeType.${place.type}`)}</td>
              <td className="px-3 py-2.5">
                <span className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={place.isActive}
                    aria-label={t('places.activeOf', { name: place.name })}
                    disabled={busyId === place.id}
                    onClick={() => onToggle(place)}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-semibold disabled:opacity-50 pointer-coarse:min-h-12"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'relative h-5 w-9 rounded-full transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition-transform',
                        place.isActive ? 'bg-green after:translate-x-4' : 'bg-muted/50',
                      )}
                    />
                    <span>{t(place.isActive ? 'places.active' : 'places.inactive')}</span>
                  </button>
                  {place.isDemo ? <DemoTag /> : null}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-right">
                <button
                  type="button"
                  aria-label={t('places.editOf', { name: place.name })}
                  onClick={() => onEdit(place)}
                  className={ICON_BUTTON}
                >
                  <Pencil className="size-4.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={t('places.deleteOf', { name: place.name })}
                  onClick={() => onDelete(place)}
                  className={cn(ICON_BUTTON, 'text-red hover:bg-red-soft')}
                >
                  <Trash2 className="size-4.5" aria-hidden="true" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
