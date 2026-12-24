import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { isApiError } from '@/shared/api/errors';
import { useErrorText } from '@/shared/api/useErrorText';
import { fieldMessage, useLanguage, useT } from '@/shared/i18n';
import { Button, ChipGroup, FormAlert, TextField } from '@/shared/ui';
import { PasswordField } from '../components/PasswordField';
import { useRegister } from '../hooks';
import { registerFormSchema } from '../schemas';

/** S02. A successful registration is already logged in (CG-01). */
export function RegisterScreen() {
  const t = useT();
  const errorText = useErrorText();
  const { search } = useLocation();
  const { language, setLanguage } = useLanguage();
  const registration = useRegister();
  const { register, control, handleSubmit, formState } = useForm({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: '', email: '', password: '', language },
  });
  const { errors } = formState;
  const pending = registration.isPending;
  const emailTaken = isApiError(registration.error) && registration.error.code === 'EMAIL_TAKEN';
  const loginLink = (label: string) => (
    <Link
      to={{ pathname: '/login', search }}
      className="inline-flex min-h-12 items-center font-semibold text-green underline"
    >
      {label}
    </Link>
  );

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) =>
        registration.mutate(values, { onSuccess: () => setLanguage(values.language) }),
      )}
      className="flex flex-col gap-4 pt-4"
    >
      <h1>{t('auth.registerTitle')}</h1>
      {registration.isError && !emailTaken ? (
        <FormAlert>{errorText(registration.error)}</FormAlert>
      ) : null}
      <TextField
        label={t('auth.name')}
        autoComplete="name"
        disabled={pending}
        error={fieldMessage(t, errors.name?.message)}
        {...register('name')}
      />
      <div className="flex flex-col">
        <TextField
          label={t('auth.email')}
          type="email"
          inputMode="email"
          autoComplete="username"
          disabled={pending}
          error={
            fieldMessage(t, errors.email?.message) ??
            (emailTaken ? errorText(registration.error) : undefined)
          }
          {...register('email')}
        />
        {emailTaken ? <div>{loginLink(t('auth.login'))}</div> : null}
      </div>
      <PasswordField
        autoComplete="new-password"
        hint={t('auth.passwordHint')}
        disabled={pending}
        error={fieldMessage(t, errors.password?.message)}
        {...register('password')}
      />
      <Controller
        control={control}
        name="language"
        render={({ field }) => (
          <div className="flex flex-col gap-1.5">
            <p aria-hidden="true" className="text-sm font-semibold">
              {t('auth.language')}
            </p>
            <ChipGroup
              label={t('auth.language')}
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: 'roman-ur', label: t('nav.languageRomanUrdu') },
                { value: 'en', label: t('nav.languageEnglish') },
              ]}
            />
          </div>
        )}
      />
      <Button type="submit" fullWidth loading={pending}>
        {t('auth.createAccount')}
      </Button>
      <p className="text-center text-base">
        {t('auth.haveAccount')} {loginLink(t('auth.login'))}
      </p>
    </form>
  );
}
