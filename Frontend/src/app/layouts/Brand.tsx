import { Link } from 'react-router-dom';
import { useT } from '@/shared/i18n';
import { cn } from '@/shared/utils/format';

export function Brand({ onDark = false }: { onDark?: boolean }) {
  const t = useT();
  return (
    <Link
      to="/"
      className={cn(
        'inline-flex min-h-12 items-center gap-2.5 whitespace-nowrap font-display text-xl font-bold',
        onDark ? 'text-white' : 'text-navy',
      )}
    >
      <img src="/favicon.svg" alt="" className="size-8" />
      {t('app.name')}
    </Link>
  );
}
