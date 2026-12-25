import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { useLastLocation } from '@/shared/device/lastLocation';
import { useT } from '@/shared/i18n';
import { Button, Sheet } from '@/shared/ui';
import { LocationChooser } from './LocationChooser';

/** Shows which place the "near me" views use, and changes it. */
export function LocationButton({ className }: { className?: string }) {
  const t = useT();
  const location = useLastLocation();
  const [open, setOpen] = useState(false);
  const name = location
    ? (location.area ?? t(location.accuracyM === undefined ? 'location.pin' : 'location.mine'))
    : t('location.choose');

  return (
    <>
      <Button
        variant="secondary"
        className={className}
        onClick={() => setOpen(true)}
        aria-label={location ? t('location.change', { place: name }) : name}
      >
        <MapPin className="size-4 shrink-0 text-green" aria-hidden="true" />
        <span className="truncate">{name}</span>
      </Button>
      <Sheet open={open} wide title={t('location.choose')} onClose={() => setOpen(false)}>
        <p className="text-muted">{t('location.why')}</p>
        <LocationChooser confirmLabel={t('location.use')} onDone={() => setOpen(false)} />
      </Sheet>
    </>
  );
}
