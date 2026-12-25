import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { flattenPages } from '@/shared/api/pages';
import { useErrorText } from '@/shared/api/useErrorText';
import { useT } from '@/shared/i18n';
import { CITY_CENTER } from '@/shared/map/areas';
import { LazyMap } from '@/shared/map/LazyMap';
import type { PinKind } from '@/shared/map/pins';
import {
  Button,
  ChipGroup,
  ConfirmSheet,
  EmptyState,
  LoadMore,
  PageHeader,
  Panel,
  QueryError,
  Sheet,
  Skeleton,
  useToast,
} from '@/shared/ui';
import { PlaceForm } from '../components/PlaceForm';
import { PlacesTable } from '../components/PlacesTable';
import { useAdminPlaces, useDeletePlace, useSetPlaceActive } from '../hooks';
import { PLACE_TYPES, type AdminPlace } from '../schemas';

function pinKind({ type, isActive }: AdminPlace): PinKind {
  if (!isActive) return 'blocked';
  if (type === 'WATER') return 'water';
  return type === 'SHADE' ? 'shade' : 'other';
}

/** Section 9.5 (F-HEAT-04). */
export function AdminPlacesScreen() {
  const t = useT();
  const errorText = useErrorText();
  const showToast = useToast();
  const [params, setParams] = useSearchParams();
  const type = PLACE_TYPES.find((value) => value === params.get('type'));
  const query = useAdminPlaces(type);
  const setActive = useSetPlaceActive();
  const remove = useDeletePlace();
  const [selectedId, setSelectedId] = useState<string>();
  const [form, setForm] = useState<{ place: AdminPlace | null } | null>(null);
  const [deleting, setDeleting] = useState<AdminPlace | null>(null);
  const places = flattenPages(query.data);
  const selected = places.find(({ id }) => id === selectedId);
  const showError = (error: unknown) => showToast(errorText(error), 'error');
  const addButton = (
    <Button onClick={() => setForm({ place: null })}>
      <Plus className="size-5" aria-hidden="true" />
      {t('places.add')}
    </Button>
  );

  let content;
  if (query.isPending) {
    content = <Skeleton lines={8} className="p-5" label={t('common.loading')} />;
  } else if (query.isError && places.length === 0) {
    content = <QueryError error={query.error} onRetry={() => void query.refetch()} />;
  } else if (places.length === 0) {
    content = <EmptyState title={t('places.empty')} />;
  } else {
    content = (
      <>
        <PlacesTable
          places={places}
          selectedId={selectedId}
          busyId={setActive.isPending ? setActive.variables.id : undefined}
          onSelect={setSelectedId}
          onEdit={(place) => setForm({ place })}
          onDelete={setDeleting}
          onToggle={({ id, isActive }) =>
            setActive.mutate({ id, isActive: !isActive }, { onError: showError })
          }
        />
        <div className="flex justify-center p-3 empty:hidden">
          <LoadMore query={query} />
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t('places.title')} description={t('places.intro')} actions={addButton} />
      <ChipGroup
        label={t('places.type')}
        value={type ?? 'ALL'}
        onChange={(value) => setParams(value === 'ALL' ? {} : { type: value }, { replace: true })}
        options={[
          { value: 'ALL', label: t('common.all') },
          ...PLACE_TYPES.map((value) => ({ value, label: t(`placeType.${value}`) })),
        ]}
      />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:items-start">
        <Panel flush title={t('places.listTitle')}>
          {content}
        </Panel>
        <LazyMap
          wheelZoom
          className="h-80 xl:sticky xl:top-20 xl:h-[calc(100dvh-7rem)] xl:max-h-[680px]"
          label={t('places.mapLabel')}
          center={selected?.location ?? CITY_CENTER}
          zoom={selected ? 15 : 11}
          selectedId={selectedId}
          onSelect={setSelectedId}
          pins={places.map((place) => ({
            id: place.id,
            position: place.location,
            label: place.name,
            kind: pinKind(place),
          }))}
        />
      </div>

      <Sheet
        wide
        open={form !== null}
        title={t(form?.place ? 'places.editTitle' : 'places.addTitle')}
        onClose={() => setForm(null)}
      >
        {form ? <PlaceForm place={form.place} onDone={() => setForm(null)} /> : null}
      </Sheet>
      <ConfirmSheet
        danger
        open={deleting !== null}
        title={t('places.deleteTitle')}
        confirmLabel={t('places.delete')}
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (!deleting) return;
          remove.mutate(deleting.id, {
            onSuccess: () => showToast(t('places.deleted')),
            onError: showError,
            onSettled: () => setDeleting(null),
          });
        }}
      >
        <p>{t('places.deleteBody', { name: deleting?.name ?? '' })}</p>
      </ConfirmSheet>
    </div>
  );
}
