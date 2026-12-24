import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import type { LatLng } from '@/shared/domain/schemas';

export type MapPin = { id: string; position: LatLng; label: string; muted?: boolean };

export type BaseMapProps = {
  center: LatLng;
  zoom?: number;
  pins?: MapPin[];
  selectedId?: string | undefined;
  onSelect?: (id: string) => void;
  /** When set, tapping the map or dragging the pin reports a position. */
  onPick?: (position: LatLng) => void;
  onCenterChange?: (center: LatLng) => void;
  label: string;
  className?: string;
};

function pinIcon(color: string, large: boolean): L.DivIcon {
  const width = large ? 40 : 32;
  const height = width * 1.25;
  return L.divIcon({
    className: '',
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    html: `<svg viewBox="0 0 32 40" width="${width}" height="${height}" aria-hidden="true"><path d="M16 1C8 1 2 7 2 15c0 10 14 24 14 24s14-14 14-24C30 7 24 1 16 1z" fill="${color}" stroke="#fff" stroke-width="2"/><circle cx="16" cy="15" r="5" fill="#fff"/></svg>`,
  });
}

function MapEvents({ onPick, onCenterChange }: Pick<BaseMapProps, 'onPick' | 'onCenterChange'>) {
  const map = useMapEvents({
    click: ({ latlng }) => onPick?.({ lat: latlng.lat, lng: latlng.wrap().lng }),
    moveend: () => {
      const { lat, lng } = map.getCenter().wrap();
      onCenterChange?.({ lat, lng });
    },
  });
  return null;
}

function FollowCenter({ center: { lat, lng }, zoom }: { center: LatLng; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], Math.max(map.getZoom(), zoom));
  }, [map, lat, lng, zoom]);
  return null;
}

export default function BaseMap({
  center,
  zoom = 15,
  pins = [],
  selectedId,
  onSelect,
  onPick,
  onCenterChange,
  label,
  className = 'h-64',
}: BaseMapProps) {
  return (
    // `isolate` keeps Leaflet's high z-indexes below the header and sheets.
    <section
      aria-label={label}
      className={`isolate overflow-hidden rounded-[var(--radius-card)] border border-line ${className}`}
    >
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom={false}
        className="size-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FollowCenter center={center} zoom={zoom} />
        <MapEvents onPick={onPick} onCenterChange={onCenterChange} />
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            position={[pin.position.lat, pin.position.lng]}
            icon={pinIcon(pin.muted ? '#4a557a' : '#0b7a3e', pin.id === selectedId)}
            title={pin.label}
            alt={pin.label}
            draggable={Boolean(onPick)}
            eventHandlers={{
              click: () => onSelect?.(pin.id),
              keypress: (event) => {
                if (event.originalEvent.key === 'Enter') onSelect?.(pin.id);
              },
              dragend: (event) => {
                const { lat, lng } = (event.target as L.Marker).getLatLng().wrap();
                onPick?.({ lat, lng });
              },
            }}
          />
        ))}
      </MapContainer>
    </section>
  );
}
