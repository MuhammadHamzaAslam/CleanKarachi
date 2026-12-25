import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { useT } from '@/shared/i18n';

/** Login and registration: the form, and beside it on wide screens what the account is for. */
export function AuthPage({ children }: { children: ReactNode }) {
  const t = useT();
  const points = [t('auth.point1'), t('auth.point2'), t('auth.point3')];
  return (
    <div className="grid lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-2">
      <div className="flex items-start justify-center bg-white px-4 py-8 lg:items-center lg:px-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
      <aside className="flex flex-col justify-end bg-navy-deep text-white max-lg:hidden">
        <div className="flex flex-1 flex-col justify-center gap-8 px-12 xl:px-20">
          <p className="max-w-[14ch] font-display text-5xl font-bold leading-[1.1] xl:text-6xl">
            {t('home.headline')}
          </p>
          <ul className="flex flex-col gap-4 text-lg">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <Check className="mt-1 size-5 shrink-0 text-yellow" aria-hidden="true" />
                <span className="max-w-[45ch] text-white/90">{point}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="patti" />
      </aside>
    </div>
  );
}
