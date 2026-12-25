import { Link } from 'react-router-dom';
import { MapExplorer } from '@/features/map';
import { flags } from '@/shared/config/flags';
import { useT } from '@/shared/i18n';
import { Panel } from '@/shared/ui';

export function MapPanel({ className }: { className?: string }) {
  const t = useT();
  if (!flags.p1) return null;
  return (
    <Panel
      flush
      title={t('map.title')}
      className={className ?? ''}
      action={
        <Link to="/map" className="font-semibold text-green underline">
          {t('map.openFull')}
        </Link>
      }
    >
      <MapExplorer className="h-[420px]" />
    </Panel>
  );
}
