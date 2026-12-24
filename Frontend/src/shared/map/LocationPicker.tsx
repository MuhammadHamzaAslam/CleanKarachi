import { LocateFixed, MapPin } from 'lucide-react';
import { useRef } from 'react';
import type { UserLocation } from '@/shared/device/lastLocation';
import { useGeolocation } from '@/shared/device/useGeolocation';
import type { LatLng } from '@/shared/domain/schemas';
import { useT } from '@/shared/i18n';
import { Button, FieldError } from '@/shared/ui';
import { LazyMap } from './LazyMap';

/** Where the map opens. It is never used as the user's location. */
const KARACHI: LatLng = { lat: 24.8607, lng: 67.0011 };
const POOR_ACCURACY_M = 100;

type LocationPickerProps = {
  value: UserLocation | null;
  onChange: (location: UserLocation) => void;
  error?: string | undefined;
  disabled?: boolean;
};

export function LocationPicker({ value, onChange, error, disabled = false }: LocationPickerProps) {
  const t = useT();
  const mapCenter = useRef<LatLng>(value ?? KARACHI);
  const { status, locate } = useGeolocation(onChange);
  const accuracy = value?.accuracyM;

  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="secondary"
        onClick={locate}
        loading={status === 'locating'}
        disabled={disabled}
      >
        <LocateFixed className="size-5" aria-hidden="true" />
        {t('location.useMine')}
      </Button>
      {status === 'denied' || status === 'unavailable' ? (
        <p role="alert" className="text-sm font-semibold text-red">
          {t(status === 'denied' ? 'location.denied' : 'location.unavailable')}
        </p>
      ) : null}

      <LazyMap
        label={t('location.mapLabel')}
        center={value ?? KARACHI}
        zoom={value ? 16 : 11}
        pins={value ? [{ id: 'picked', position: value, label: t('location.pin') }] : []}
        {...(disabled ? {} : { onPick: (position: LatLng) => onChange(position) })}
        onCenterChange={(center) => {
          mapCenter.current = center;
        }}
      />
      {/* The same choice without a pointer: move the map with arrow keys, then press this. */}
      <Button variant="ghost" disabled={disabled} onClick={() => onChange(mapCenter.current)}>
        <MapPin className="size-5" aria-hidden="true" />
        {t('location.pinCenter')}
      </Button>

      <p role="status" className="text-sm text-muted">
        {!value
          ? t('location.none')
          : accuracy === undefined
            ? t('location.pinned')
            : accuracy > POOR_ACCURACY_M
              ? t('location.inaccurate', { meters: Math.round(accuracy) })
              : t('location.accurate', { meters: Math.round(accuracy) })}
      </p>
      <FieldError message={error} />
    </div>
  );
}
