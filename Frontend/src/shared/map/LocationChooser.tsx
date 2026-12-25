import { useState } from 'react';
import { setLastLocation, useLastLocation, type UserLocation } from '@/shared/device/lastLocation';
import { Button } from '@/shared/ui';
import { LocationPicker } from './LocationPicker';

type LocationChooserProps = { confirmLabel: string; onDone?: () => void };

/** Chooses the place that all "near me" views use. */
export function LocationChooser({ confirmLabel, onDone }: LocationChooserProps) {
  const current = useLastLocation();
  const [picked, setPicked] = useState<UserLocation | null>(null);
  const choice = picked ?? current;
  return (
    <div className="flex flex-col gap-4">
      <LocationPicker value={choice} onChange={setPicked} />
      <Button
        disabled={!choice}
        onClick={() => {
          setLastLocation(choice);
          onDone?.();
        }}
      >
        {confirmLabel}
      </Button>
    </div>
  );
}
