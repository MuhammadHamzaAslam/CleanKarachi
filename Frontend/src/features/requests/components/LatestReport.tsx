import { useT } from '@/shared/i18n';
import { useMyReports } from '../hooks';
import { ReportCard } from './ReportCard';

/** Home extra: stays silent while loading, on error and when there is no report. */
export function LatestReport() {
  const t = useT();
  const latest = useMyReports(1).data?.pages[0]?.items[0];
  if (!latest) return null;
  return (
    <section className="flex flex-col gap-2">
      <h2>{t('home.latestReport')}</h2>
      <ReportCard report={latest} />
    </section>
  );
}
