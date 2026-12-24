import type { BaseMapProps } from '@/shared/map/BaseMap';

/** Stands in for Leaflet. Exposes pins and picking as buttons. */
export default function FakeMap({ label, pins = [], onPick, onSelect }: BaseMapProps) {
  return (
    <section aria-label={label}>
      {pins.map((pin) => (
        <button key={pin.id} type="button" onClick={() => onSelect?.(pin.id)}>
          pin {pin.label} {pin.position.lat},{pin.position.lng}
        </button>
      ))}
      {onPick ? (
        <button type="button" onClick={() => onPick({ lat: 24.93, lng: 67.11 })}>
          tap map
        </button>
      ) : null}
    </section>
  );
}
