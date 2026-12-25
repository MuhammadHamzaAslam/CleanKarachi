import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { serverFieldNames } from '@/shared/api/fieldErrors';
import { useErrorText } from '@/shared/api/useErrorText';
import { fieldMessage, useT } from '@/shared/i18n';
import { LocationPicker } from '@/shared/map/LocationPicker';
import { Button, FormAlert, SelectField, TextField, Toggle, useToast } from '@/shared/ui';
import { useSavePlace } from '../hooks';
import { PLACE_TYPES, placeFormSchema, type AdminPlace, type PlaceFormValues } from '../schemas';

const FIELDS = ['name', 'type', 'location', 'address'] as const;

type PlaceFormProps = { place: AdminPlace | null; onDone: () => void };

/** Adds a place, or changes the given one. */
export function PlaceForm({ place, onDone }: PlaceFormProps) {
  const t = useT();
  const errorText = useErrorText();
  const showToast = useToast();
  const save = useSavePlace();
  const { register, control, handleSubmit, setError, formState } = useForm<PlaceFormValues>({
    resolver: zodResolver(placeFormSchema),
    defaultValues: {
      name: place?.name ?? '',
      type: place?.type ?? 'WATER',
      location: place?.location ?? null,
      address: place?.address ?? '',
      isActive: place?.isActive ?? true,
      isDemo: place?.isDemo ?? false,
    },
  });
  const { errors } = formState;
  const pending = save.isPending;

  const onValid = ({ location, ...values }: PlaceFormValues) => {
    if (!location) return;
    save.mutate(
      {
        id: place?.id ?? null,
        input: { ...values, location: { lat: location.lat, lng: location.lng } },
      },
      {
        onSuccess: () => {
          showToast(t(place ? 'places.saved' : 'places.added'));
          onDone();
        },
        onError: (error) => {
          const names = serverFieldNames(error);
          FIELDS.filter((name) => names.includes(name)).forEach((name) =>
            setError(name, { message: 'validation.invalid' }),
          );
        },
      },
    );
  };

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(onValid)(event)}
      className="flex flex-col gap-5"
    >
      {save.isError ? <FormAlert>{errorText(save.error)}</FormAlert> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t('places.name')}
          autoComplete="off"
          disabled={pending}
          error={fieldMessage(t, errors.name?.message)}
          {...register('name')}
        />
        <SelectField
          label={t('places.type')}
          disabled={pending}
          options={PLACE_TYPES.map((value) => ({ value, label: t(`placeType.${value}`) }))}
          {...register('type')}
        />
      </div>
      <TextField
        label={t('places.address')}
        autoComplete="off"
        disabled={pending}
        error={fieldMessage(t, errors.address?.message)}
        {...register('address')}
      />
      <div className="flex flex-col gap-1.5">
        <h3 className="text-sm font-semibold">{t('places.location')}</h3>
        <Controller
          control={control}
          name="location"
          render={({ field }) => (
            <LocationPicker
              value={field.value}
              onChange={field.onChange}
              disabled={pending}
              mapClassName="h-56"
              error={fieldMessage(t, errors.location?.message)}
            />
          )}
        />
      </div>
      <div className="grid gap-x-5 sm:grid-cols-2">
        <Toggle
          label={t('places.active')}
          hint={t('places.activeHint')}
          disabled={pending}
          {...register('isActive')}
        />
        <Toggle
          label={t('places.demo')}
          hint={t('places.demoHint')}
          disabled={pending}
          {...register('isDemo')}
        />
      </div>
      <div className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row-reverse">
        <Button type="submit" loading={pending}>
          {t(place ? 'places.save' : 'places.add')}
        </Button>
        <Button variant="secondary" disabled={pending} onClick={onDone}>
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  );
}
