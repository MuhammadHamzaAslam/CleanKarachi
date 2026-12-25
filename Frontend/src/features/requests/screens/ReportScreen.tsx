import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { Controller, useForm, useWatch, type FieldErrors } from 'react-hook-form';
import { useBlocker, useNavigate } from 'react-router-dom';
import { RecyclablesCard } from '@/features/ai';
import { isApiError } from '@/shared/api/errors';
import { serverFieldNames } from '@/shared/api/fieldErrors';
import { useErrorText } from '@/shared/api/useErrorText';
import { flags } from '@/shared/config/flags';
import { useLastLocation } from '@/shared/device/lastLocation';
import { useOnline } from '@/shared/device/useOnline';
import type { Recyclable } from '@/shared/domain/recyclable';
import { CATEGORIES } from '@/shared/domain/schemas';
import { fieldMessage, useT } from '@/shared/i18n';
import { LocationPicker } from '@/shared/map/LocationPicker';
import {
  Button,
  ChipGroup,
  ConfirmSheet,
  FieldError,
  FormAlert,
  PageHeader,
  Panel,
  PhotoInput,
  TextArea,
  TextField,
  useToast,
} from '@/shared/ui';
import { DuplicateSuggestions } from '../components/DuplicateSuggestions';
import { clearDraft, loadDraft, saveDraft } from '../draft';
import { useCreateReport } from '../hooks';
import { MAX_DESCRIPTION, reportFormSchema, type ReportFormValues } from '../schemas';

// Screen order, which decides the first error to focus.
const FIELDS = ['photos', 'category', 'description', 'location', 'address'] as const;
type FieldName = (typeof FIELDS)[number];
const SERVER_FIELDS: Record<string, FieldName> = {
  photos: 'photos',
  lat: 'location',
  lng: 'location',
  address: 'address',
  category: 'category',
  description: 'description',
};
const sectionId = (name: FieldName) => `report-${name}`;

function focusSection(name: FieldName): void {
  const section = document.getElementById(sectionId(name));
  section?.scrollIntoView?.({ block: 'center' });
  (section?.querySelector<HTMLElement>('input:not([type=file]), textarea') ?? section)?.focus({
    preventScroll: true,
  });
}

/** S05. One screen, no wizard: what it is on the left, where it is on the right. */
export function ReportScreen() {
  const t = useT();
  const errorText = useErrorText();
  const showToast = useToast();
  const navigate = useNavigate();
  const online = useOnline();
  const createReport = useCreateReport();
  const knownLocation = useLastLocation();
  const [draft] = useState(loadDraft);
  const { register, control, handleSubmit, setError, formState } = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    shouldFocusError: false,
    defaultValues: {
      photos: [],
      // Shown on the map, so the user can move the pin before sending.
      location: knownLocation,
      address: draft.address,
      category: draft.category,
      description: draft.description,
    },
  });
  const { errors } = formState;
  const values = useWatch({ control });
  const { clientRequestId } = draft;
  const photos = useWatch({ control, name: 'photos' });
  const location = useWatch({ control, name: 'location' });
  const [recyclables, setRecyclables] = useState<Recyclable[] | null>(null);
  const { address = '', category = null, description = '' } = values;
  const hasContent = Boolean(values.photos?.length || description.trim() || address.trim());
  const pending = createReport.isPending;

  const submitted = useRef(false);
  useEffect(() => {
    if (!submitted.current) saveDraft({ clientRequestId, category, description, address });
  }, [clientRequestId, category, description, address]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasContent && !submitted.current && currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!hasContent) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasContent]);

  const onInvalid = (invalid: FieldErrors<ReportFormValues>) => {
    const first = FIELDS.find((name) => invalid[name]);
    if (first) focusSection(first);
  };

  const onServerError = (error: unknown) => {
    const isPhotoProblem =
      isApiError(error) && (error.code === 'FILE_TOO_LARGE' || error.code === 'UNSUPPORTED_MEDIA');
    const names: FieldName[] = isPhotoProblem
      ? ['photos']
      : serverFieldNames(error).flatMap((name) => SERVER_FIELDS[name] ?? []);
    names.forEach((name) =>
      setError(name, { message: isPhotoProblem ? `errors.${error.code}` : 'validation.invalid' }),
    );
    if (names[0]) focusSection(names[0]);
  };

  const onValid = (form: ReportFormValues) => {
    if (pending || submitted.current || !form.location || !form.category) return;
    createReport.mutate(
      { ...form, location: form.location, category: form.category, clientRequestId, recyclables },
      {
        onSuccess: ({ requestId }) => {
          submitted.current = true;
          clearDraft();
          showToast(t('report.sent'));
          void navigate(`/activity/reports/${requestId}`, { replace: true });
        },
        onError: onServerError,
      },
    );
  };

  const formLevelError =
    createReport.isError && !Object.keys(errors).length ? errorText(createReport.error) : null;

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(onValid, onInvalid)(event)}>
      <div className="flex flex-col gap-5">
        <PageHeader title={t('report.title')} description={t('report.intro')} />
        <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
          <div className="flex min-w-0 flex-col gap-5">
            <Panel title={t('report.what')}>
              <div className="flex flex-col gap-6">
                <div id={sectionId('photos')} tabIndex={-1} className="outline-none">
                  <Controller
                    control={control}
                    name="photos"
                    render={({ field }) => (
                      <PhotoInput
                        label={t('report.photos')}
                        value={field.value}
                        onChange={(photos) => {
                          field.onChange(photos);
                          setRecyclables(null);
                        }}
                        disabled={pending}
                        error={fieldMessage(t, errors.photos?.message)}
                      />
                    )}
                  />
                </div>
                <div
                  id={sectionId('category')}
                  tabIndex={-1}
                  className="flex flex-col gap-2 outline-none"
                >
                  <h3 className="text-sm font-semibold">{t('report.category')}</h3>
                  <Controller
                    control={control}
                    name="category"
                    render={({ field }) => (
                      <ChipGroup
                        label={t('report.category')}
                        value={field.value}
                        onChange={field.onChange}
                        options={CATEGORIES.map((value) => ({
                          value,
                          label: t(`category.${value}`),
                        }))}
                      />
                    )}
                  />
                  {category === 'HAZARDOUS' ? (
                    <p
                      role="status"
                      className="rounded-[var(--radius-button)] bg-yellow p-3 text-base font-semibold"
                    >
                      {t('report.hazardousWarning')}
                    </p>
                  ) : null}
                  <FieldError message={fieldMessage(t, errors.category?.message)} />
                </div>
                <div id={sectionId('description')}>
                  <TextArea
                    label={t('report.description')}
                    hint={`${description.length}/${MAX_DESCRIPTION}`}
                    maxLength={MAX_DESCRIPTION}
                    disabled={pending}
                    error={fieldMessage(t, errors.description?.message)}
                    {...register('description')}
                  />
                </div>
              </div>
            </Panel>
            {flags.p1 ? (
              <RecyclablesCard
                key={photos.map((photo) => `${photo.name}-${photo.lastModified}`).join('|')}
                photos={photos}
                value={recyclables}
                onChange={setRecyclables}
              />
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            <Panel title={t('report.where')}>
              <div className="flex flex-col gap-5">
                <div id={sectionId('location')} tabIndex={-1} className="outline-none">
                  <Controller
                    control={control}
                    name="location"
                    render={({ field }) => (
                      <LocationPicker
                        value={field.value}
                        onChange={field.onChange}
                        disabled={pending}
                        error={fieldMessage(t, errors.location?.message)}
                      />
                    )}
                  />
                </div>
                <div id={sectionId('address')}>
                  <TextField
                    label={t('report.address')}
                    autoComplete="off"
                    disabled={pending}
                    error={fieldMessage(t, errors.address?.message)}
                    {...register('address')}
                  />
                </div>
              </div>
            </Panel>
            {flags.p1 ? <DuplicateSuggestions location={location} category={category} /> : null}
            <div className="flex flex-col gap-3">
              {formLevelError ? <FormAlert>{formLevelError}</FormAlert> : null}
              <Button
                type="submit"
                className="min-h-14 text-lg"
                loading={pending}
                disabled={!online}
              >
                {t(pending ? 'report.sending' : 'report.send')}
              </Button>
              {pending || !online ? (
                <p role="status" className="text-center text-sm text-muted">
                  {t(pending ? 'photo.uploading' : 'offline.submit')}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <ConfirmSheet
        open={blocker.state === 'blocked'}
        title={t('report.leaveTitle')}
        confirmLabel={t('report.leaveConfirm')}
        cancelLabel={t('report.leaveStay')}
        onClose={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
      >
        <p>{t('report.leaveBody')}</p>
      </ConfirmSheet>
    </form>
  );
}
