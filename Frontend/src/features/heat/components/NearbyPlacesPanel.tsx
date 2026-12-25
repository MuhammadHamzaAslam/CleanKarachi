import { Link } from 'react-router-dom';
import { useT } from '@/shared/i18n';
import { LocationButton } from '@/shared/map/LocationButton';
import { Panel } from '@/shared/ui';
import { useHeat } from '../hooks';
import { PlaceList } from './PlaceList';

const SHOWN = 3;

/** Dashboard panel. Uses the places that came with the heat answer, so it costs no request. */
export function NearbyPlacesPanel({ className }: { className?: string }) {
  const t = useT();
  const { query, location } = useHeat();
  const places = query.data?.places.slice(0, SHOWN) ?? [];

  let content;
  if (!location) {
    content = (
      <div className="flex flex-col items-start gap-3 p-4 lg:p-5">
        <p className="text-muted">{t('heat.needLocation')}</p>
        <LocationButton />
      </div>
    );
  } else if (places.length === 0) {
    content = (
      <p className="p-4 text-muted lg:p-5">
        {t(query.isPending ? 'common.loading' : 'heat.empty')}
      </p>
    );
  } else {
    content = <PlaceList places={places} showDistance />;
  }

  return (
    <Panel
      flush
      title={t('heat.placesTitle')}
      className={className ?? ''}
      action={
        <Link to="/heat" className="font-semibold text-green underline">
          {t('common.seeAll')}
        </Link>
      }
    >
      {content}
    </Panel>
  );
}
