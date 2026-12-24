import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { LatestReport } from '@/features/requests';
import { useT } from '@/shared/i18n';

const ACTION =
  'inline-flex min-h-14 items-center justify-center rounded-[var(--radius-button)] px-4 text-center text-lg font-bold';

/** S03 without the heat strip, which needs the SK-5 endpoints. */
export function HomeScreen() {
  const t = useT();
  const { user, isCitizen } = useAuth();
  const isStaff = user !== null && !isCitizen;
  const steps = [t('home.step1'), t('home.step2'), t('home.step3')];

  return (
    <div className="flex flex-col gap-6">
      <section className="-mx-4 -mt-4 flex flex-col gap-5 bg-navy px-4 pb-6 pt-8 text-white">
        <h1 className="max-w-[14ch] text-4xl leading-tight text-white">{t('home.headline')}</h1>
        <p className="max-w-[36ch] text-lg">{t('home.intro')}</p>
        {isStaff ? null : (
          <div className="flex flex-col gap-3">
            <Link to="/report" className={`${ACTION} bg-yellow text-navy hover:bg-yellow/90`}>
              {t('home.report')}
            </Link>
            <Link
              to="/cleanups"
              className={`${ACTION} border border-white text-white hover:bg-white/10`}
            >
              {t('home.help')}
            </Link>
          </div>
        )}
      </section>

      {isCitizen ? <LatestReport /> : null}

      <section className="flex flex-col gap-3">
        <h2>{t('home.howTitle')}</h2>
        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <li key={step} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-navy font-display font-bold"
              >
                {index + 1}
              </span>
              <span className="pt-0.5 text-base">{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
