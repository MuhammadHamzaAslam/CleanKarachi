import { Home, ShieldAlert, SearchX } from 'lucide-react';
import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { useT } from '@/shared/i18n';
import { ButtonLink } from '@/shared/ui';

export function NotFoundScreen() {
  const t = useT();
  return (
    <section className="flex flex-col items-center gap-3 py-10 text-center">
      <SearchX className="size-10 text-muted" aria-hidden="true" />
      <h1>{t('notFound.title')}</h1>
      <p className="max-w-sm text-base text-muted">{t('notFound.body')}</p>
      <ButtonLink to="/">
        <Home className="size-4" aria-hidden="true" />
        {t('notFound.action')}
      </ButtonLink>
    </section>
  );
}

export function ForbiddenScreen() {
  const t = useT();
  return (
    <section className="flex flex-col items-center gap-3 py-10 text-center">
      <ShieldAlert className="size-10 text-red" aria-hidden="true" />
      <h1>{t('forbidden.title')}</h1>
      <p className="max-w-sm text-base text-muted">{t('forbidden.body')}</p>
      <ButtonLink to="/">
        <Home className="size-4" aria-hidden="true" />
        {t('forbidden.action')}
      </ButtonLink>
    </section>
  );
}

/** Route-level error element for loader or render errors inside the router. */
export function RouteErrorScreen() {
  const error = useRouteError();
  const t = useT();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <section className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <h1>{isNotFound ? t('notFound.title') : t('errorBoundary.title')}</h1>
      <p className="max-w-sm text-base text-muted">
        {isNotFound ? t('notFound.body') : t('errorBoundary.body')}
      </p>
      <ButtonLink to="/">{t('notFound.action')}</ButtonLink>
    </section>
  );
}
