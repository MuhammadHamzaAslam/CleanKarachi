import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useErrorText } from '@/shared/api/useErrorText';
import { useOnline } from '@/shared/device/useOnline';
import { useT } from '@/shared/i18n';
import {
  Button,
  FormAlert,
  PhotoInput,
  PhotoStrip,
  QueryError,
  Skeleton,
  useToast,
} from '@/shared/ui';
import { useCompleteJob, useJob } from '../hooks';

/** S11. The after photo is mandatory. */
export function MarkDoneScreen() {
  const t = useT();
  const errorText = useErrorText();
  const showToast = useToast();
  const navigate = useNavigate();
  const online = useOnline();
  const { id = '' } = useParams();
  const query = useJob(id);
  const complete = useCompleteJob(id);
  const [photos, setPhotos] = useState<File[]>([]);
  const job = query.data;
  const detailPath = `/cleanups/${id}`;

  if (query.isPending) return <Skeleton lines={8} label={t('common.loading')} />;
  if (!job) {
    return (
      <QueryError
        error={query.error}
        onRetry={() => void query.refetch()}
        notFound={{ title: t('jobs.gone'), to: '/cleanups', action: t('jobs.seeOthers') }}
      />
    );
  }
  // Not my active claim, or already finished by an attempt whose reply was lost.
  if (job.status !== 'CLAIMED' || !job.claimedByMe) return <Navigate to={detailPath} replace />;

  const reason = !online ? 'offline.submit' : photos.length === 0 ? 'done.photoNeeded' : null;

  return (
    <section className="flex flex-col gap-5">
      <h1>{t('done.title')}</h1>
      <div className="flex flex-col gap-2">
        <h2>{t('photo.before')}</h2>
        <PhotoStrip photos={job.photos} label={t('photo.before')} />
      </div>
      <PhotoInput
        label={t('done.afterPhotos')}
        value={photos}
        onChange={setPhotos}
        disabled={complete.isPending}
      />
      {complete.isError ? <FormAlert>{errorText(complete.error)}</FormAlert> : null}
      <Button
        fullWidth
        loading={complete.isPending}
        disabled={reason !== null}
        aria-describedby="done-reason"
        onClick={() =>
          complete.mutate(photos, {
            onSuccess: () => {
              showToast(t('done.success'));
              void navigate(detailPath, { replace: true });
            },
          })
        }
      >
        {t(complete.isPending ? 'report.sending' : 'done.submit')}
      </Button>
      <p id="done-reason" role="status" className="text-center text-sm text-muted">
        {complete.isPending ? t('photo.uploading') : reason ? t(reason) : null}
      </p>
    </section>
  );
}
