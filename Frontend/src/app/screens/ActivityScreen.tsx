import { Link, useSearchParams } from 'react-router-dom';
import { MyCleanups } from '@/features/jobs';
import { MyReports } from '@/features/requests';
import { useT } from '@/shared/i18n';
import { ButtonLink, PageHeader } from '@/shared/ui';
import { cn } from '@/shared/utils/format';

/** S06 and S10 share one route; the tab is in the URL. */
export function ActivityScreen() {
  const t = useT();
  const [params] = useSearchParams();
  const showCleanups = params.get('tab') === 'cleanups';
  const tabs = [
    { to: '/activity', label: t('activity.reportsTab'), current: !showCleanups },
    { to: '/activity?tab=cleanups', label: t('activity.cleanupsTab'), current: showCleanups },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t('nav.activity')}
        description={t('activity.intro')}
        actions={
          showCleanups ? (
            <ButtonLink to="/cleanups">{t('cleanups.findMore')}</ButtonLink>
          ) : (
            <ButtonLink to="/report">{t('home.newReport')}</ButtonLink>
          )
        }
      />
      <nav aria-label={t('nav.activity')} className="flex border-b border-line">
        {tabs.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            replace
            aria-current={tab.current ? 'page' : undefined}
            className={cn(
              '-mb-px flex min-h-12 items-center justify-center border-b-4 px-4 text-center font-semibold max-sm:flex-1 lg:px-6',
              tab.current
                ? 'border-green text-navy'
                : 'border-transparent text-muted hover:text-navy',
            )}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {showCleanups ? <MyCleanups /> : <MyReports />}
    </div>
  );
}
