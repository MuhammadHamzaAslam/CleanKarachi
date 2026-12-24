import { useCallback, useEffect, useRef, useState } from 'react';
import type { UserLocation } from './lastLocation';

export type GeoStatus = 'idle' | 'locating' | 'denied' | 'unavailable';

const OPTIONS: PositionOptions = { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 };

/**
 * Asks for the position only when `locate` is called. With `auto`, it also runs on
 * mount if permission was already granted, which shows no prompt.
 */
export function useGeolocation(onLocation: (location: UserLocation) => void, auto = false) {
  const [status, setStatus] = useState<GeoStatus>('idle');
  const onLocationRef = useRef(onLocation);
  useEffect(() => {
    onLocationRef.current = onLocation;
  }, [onLocation]);

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('unavailable');
      return;
    }
    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setStatus('idle');
        onLocationRef.current({
          lat: coords.latitude,
          lng: coords.longitude,
          accuracyM: coords.accuracy,
        });
      },
      (error) => setStatus(error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      OPTIONS,
    );
  }, []);

  useEffect(() => {
    if (!auto || !navigator.permissions) return;
    let active = true;
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((permission) => {
        if (active && permission.state === 'granted') locate();
      })
      .catch(() => undefined); // Some browsers cannot answer; the button still works.
    return () => {
      active = false;
    };
  }, [auto, locate]);

  return { status, locate };
}
