import { LocateFixed, MapPin } from 'lucide-react';
import { useRef } from 'react';
import type { UserLocation } from '@/shared/device/lastLocation';
import { useGeolocation } from '@/shared/device/useGeolocation';
import type { LatLng } from '@/shared/domain/schemas';
import { useT } from '@/shared/i18n';
import { Button, FieldError, SelectField } from '@/shared/ui';
import { AREAS, CITY_CENTER } from './areas';
import { LazyMap } from './LazyMap';

const POOR_ACCURACY_M = 100;

type LocationPickerProps = {
  value: UserLocation | null;
  onChange: (location: UserLocation) => void;
  error?: string | undefined;
  disabled?: boolean;
  mapClassName?: string;
};

export function LocationPicker({
  value,
  onChange,
  error,
  disabled = false,
  mapClassName = 'h-64 lg:h-80',
}: LocationPickerProps) {
  const t = useT();
  const mapCenter = useRef<LatLng>(value ?? CITY_CENTER);
  const { status, locate } = useGeolocation(onChange);
  const accuracy = value?.accuracyM;

  const statusText = () => {
    if (!value) return t('location.none');
    if (value.area) return t('location.area', { area: value.area });
    if (accuracy === undefined) return t('location.pinned');
    return t(accuracy > POOR_ACCURACY_M ? 'location.inaccurate' : 'location.accurate', {
      meters: Math.round(accuracy),
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          variant="secondary"
          onClick={locate}
          loading={status === 'locating'}
          disabled={disabled}
        >
          <LocateFixed className="size-5" aria-hidden="true" />
          {t('location.useMine')}
        </Button>
        <SelectField
          hideLabel
          label={t('location.chooseArea')}
          disabled={disabled}
          value={value?.area ?? ''}
          onChange={(event) => {
            const area = AREAS.find(({ name }) => name === event.target.value);
            if (area) onChange({ lat: area.lat, lng: area.lng, area: area.name });
          }}
          options={[
            { value: '', label: t('location.chooseArea') },
            ...AREAS.map(({ name }) => ({ value: name, label: name })),
          ]}
        />
      </div>
      {status === 'denied' || status === 'unavailable' ? (
        <p role="alert" className="text-sm font-semibold text-red">
          {t(status === 'denied' ? 'location.denied' : 'location.unavailable')}
        </p>
      ) : null}

      <LazyMap
        className={mapClassName}
        label={t('location.mapLabel')}
        center={value ?? CITY_CENTER}
        zoom={value ? (value.area ? 14 : 16) : 11}
        pins={value ? [{ id: 'picked', position: value, label: t('location.pin') }] : []}
        {...(disabled ? {} : { onPick: (position: LatLng) => onChange(position) })}
        onCenterChange={(center) => {
          mapCenter.current = center;
        }}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p role="status" className="text-sm text-muted">
          {statusText()}
        </p>
        {/* The same choice without a pointer: move the map with arrow keys, then press this. */}
        <Button
          variant="ghost"
          className="-mx-2 px-2 text-sm"
          disabled={disabled}
          onClick={() => onChange(mapCenter.current)}
        >
          <MapPin className="size-4" aria-hidden="true" />
          {t('location.pinCenter')}
        </Button>
      </div>
      <FieldError message={error} />
    </div>
  );
}
