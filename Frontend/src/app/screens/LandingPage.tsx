import { BrushCleaning, Camera, Droplets } from 'lucide-react';
import { Link } from 'react-router-dom';
import { HeatStrip } from '@/features/heat';
import { MapExplorer } from '@/features/map';
import { flags } from '@/shared/config/flags';
import { useT } from '@/shared/i18n';
import { buttonClasses } from '@/shared/ui/buttonClasses';

const WIDTH = 'mx-auto w-full max-w-[1400px] px-4 lg:px-8';

/** The public home page. Its picture is the real map of the city. */
export function LandingPage() {
  const t = useT();
  const steps = [t('home.step1'), t('home.step2'), t('home.step3')];
  const offers = [
    { to: '/report', icon: Camera, title: t('home.report'), body: t('landing.reportBody') },
    { to: '/cleanups', icon: BrushCleaning, title: t('home.help'), body: t('landing.helpBody') },
    { to: '/heat', icon: Droplets, title: t('landing.heat'), body: t('landing.heatBody') },
  ];

  return (
    <>
      <section className="on-dark bg-navy-deep text-white">
        <div
          className={`${WIDTH} grid gap-8 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-12 lg:py-14`}
        >
          <div className="flex flex-col items-start gap-6">
            <h1 className="text-[44px] leading-[1.08] sm:text-6xl">{t('home.headline')}</h1>
            <p className="max-w-[42ch] text-lg text-white/85 lg:text-xl">{t('home.intro')}</p>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                to="/report"
                className={buttonClasses('accent', 'min-h-14 px-5 sm:whitespace-nowrap')}
              >
                {t('home.report')}
              </Link>
              <Link
                to="/cleanups"
                className={buttonClasses('onDark', 'min-h-14 px-5 sm:whitespace-nowrap')}
              >
                {t('home.help')}
              </Link>
            </div>
          </div>
          {flags.p1 ? (
            <MapExplorer className="h-[440px] overflow-hidden rounded-[var(--radius-card)] bg-white text-navy lg:h-[540px]" />
          ) : null}
        </div>
      </section>
      <div className="patti" />

      <div className={`${WIDTH} flex flex-col gap-14 py-10 lg:gap-20 lg:py-14`}>
        <HeatStrip linkToDetails />

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
          <h2 className="text-3xl font-bold lg:text-4xl">{t('home.howTitle')}</h2>
          <ol className="flex flex-col">
            {steps.map((step, index) => (
              <li
                key={step}
                className="grid grid-cols-[3.5rem_1fr] items-baseline border-t border-line py-5 last:border-b"
              >
                <span aria-hidden="true" className="font-display text-4xl font-bold text-green">
                  {index + 1}
                </span>
                <span className="max-w-[60ch] text-lg lg:text-xl">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid border-t-2 border-navy md:grid-cols-3">
          {offers.map(({ to, icon: Icon, title, body }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col gap-2 border-b border-line py-6 md:border-b-0 md:border-l md:px-6 md:first:border-l-0 md:first:pl-0"
            >
              <Icon className="size-7 text-green" aria-hidden="true" />
              <h2 className="text-xl group-hover:underline">{title}</h2>
              <p className="max-w-[45ch] text-muted">{body}</p>
            </Link>
          ))}
        </section>
      </div>

      <footer className="bg-navy-deep py-6 text-white/80">
        <p className={WIDTH}>{t('app.tagline')}</p>
      </footer>
    </>
  );
}
