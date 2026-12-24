import { isApiError } from '@/shared/api/errors';
import { useErrorText } from '@/shared/api/useErrorText';
import { useT } from '@/shared/i18n';
import { ButtonLink } from './ButtonLink';
import { EmptyState, ErrorState } from './States';

type QueryErrorProps = {
  error: unknown;
  onRetry: () => void;
  /** Shown for 404, which the backend also returns for other people's items. */
  notFound?: { title: string; to: string; action: string };
};

export function QueryError({ error, onRetry, notFound }: QueryErrorProps) {
  const t = useT();
  const errorText = useErrorText();
  if (notFound && isApiError(error) && error.status === 404) {
    return (
      <EmptyState
        title={notFound.title}
        action={<ButtonLink to={notFound.to}>{notFound.action}</ButtonLink>}
      />
    );
  }
  return <ErrorState message={errorText(error)} onRetry={onRetry} retryLabel={t('common.retry')} />;
}
