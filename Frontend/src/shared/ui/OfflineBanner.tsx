import { WifiOff } from 'lucide-react';
import { useOnline } from '@/shared/device/useOnline';
import { useT } from '@/shared/i18n';

/** Shows a banner when the browser goes offline (Section 5.5). */
export function OfflineBanner() {
  const t = useT();
  const online = useOnline();

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-2 bg-yellow px-4 py-2 text-sm font-semibold text-navy"
    >
      <WifiOff className="size-4 shrink-0" aria-hidden="true" />
      <span>{t('offline.banner')}</span>
    </div>
  );
}
