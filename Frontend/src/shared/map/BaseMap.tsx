import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import type { LatLng } from '@/shared/domain/schemas';
import { PIN_STYLES, type PinKind } from './pins';

export type MapPin = { id: string; position: LatLng; label: string; kind?: PinKind };

export type BaseMapProps = {
  center: LatLng;
  zoom?: number;
  pins?: MapPin[];
  selectedId?: string | undefined;
  onSelect?: (id: string) => void;
  /** When set, tapping the map or dragging the pin reports a position. */
  onPick?: (position: LatLng) => void;
  onCenterChange?: (center: LatLng) => void;
  /** Marks the user's own position. */
  me?: LatLng | undefined;
  /** Zooming with the mouse wheel. Off where it would trap page scrolling. */
  wheelZoom?: boolean;
  /** Without its own border, inside a panel that has one. */
  bare?: boolean;
  label: string;
  className?: string;
};

function pinIcon(kind: PinKind, large: boolean): L.DivIcon {
  const { color, glyph } = PIN_STYLES[kind];
  const width = large ? 42 : 30;
  const height = width * 1.25;
  return L.divIcon({
    className: '',
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    html: `<svg viewBox="0 0 32 40" width="${width}" height="${height}" aria-hidden="true"><path d="M16 1C8 1 2 7 2 15c0 10 14 24 14 24s14-14 14-24C30 7 24 1 16 1z" fill="${color}" stroke="#fff" stroke-width="2"/>${glyph}</svg>`,
  });
}

const ME_ICON = L.divIcon({
  className: '',
  iconSize: [20, 20],
  html: '<span style="display:block;width:20px;height:20px;border-radius:50%;background:#1769c2;border:3px solid #fff;box-shadow:0 0 0 6px rgb(23 105 194 / .22)"></span>',
});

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

/** While picking, a closer zoom that the user chose is kept. */
function FollowCenter({
  center: { lat, lng },
  zoom,
  keepZoom,
}: {
  center: LatLng;
  zoom: number;
  keepZoom: boolean;
}) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], keepZoom ? Math.max(map.getZoom(), zoom) : zoom);
  }, [map, lat, lng, zoom, keepZoom]);
  return null;
}

/** Leaflet measures its box once, so it must be told when the layout changes. */
function FollowSize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

/** Brings a pin into view that was chosen in a list next to the map. */
function FollowSelection({ position }: { position: LatLng | undefined }) {
  const map = useMap();
  const lat = position?.lat;
  const lng = position?.lng;
  useEffect(() => {
    if (lat !== undefined && lng !== undefined) map.panInside([lat, lng], { padding: [60, 60] });
  }, [map, lat, lng]);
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
  me,
  wheelZoom = false,
  bare = false,
  label,
  className = 'h-64',
}: BaseMapProps) {
  return (
    // `isolate` keeps Leaflet's high z-indexes below the header and dialogs.
    <section
      aria-label={label}
      className={`isolate overflow-hidden ${
        bare ? '' : 'rounded-[var(--radius-card)] border border-line'
      } ${className}`}
    >
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={zoom}
        scrollWheelZoom={wheelZoom}
        className="size-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FollowCenter center={center} zoom={zoom} keepZoom={Boolean(onPick)} />
        <FollowSize />
        <FollowSelection position={pins.find((pin) => pin.id === selectedId)?.position} />
        <MapEvents onPick={onPick} onCenterChange={onCenterChange} />
        {me ? (
          <Marker position={[me.lat, me.lng]} icon={ME_ICON} interactive={false} keyboard={false} />
        ) : null}
        {pins.map((pin) => (
          <Marker
            key={pin.id}
            position={[pin.position.lat, pin.position.lng]}
            icon={pinIcon(pin.kind ?? 'picked', pin.id === selectedId)}
            zIndexOffset={pin.id === selectedId ? 1000 : 0}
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
