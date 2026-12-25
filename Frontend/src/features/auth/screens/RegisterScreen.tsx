import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { isApiError } from '@/shared/api/errors';
import { useErrorText } from '@/shared/api/useErrorText';
import { fieldMessage, useLanguage, useT } from '@/shared/i18n';
import { Button, FormAlert, TextField } from '@/shared/ui';
import { AuthPage } from '../components/AuthPage';
import { PasswordField } from '../components/PasswordField';
import { useRegister } from '../hooks';
import { registerFormSchema } from '../schemas';

/** S02. A successful registration is already logged in (CG-01). */
export function RegisterScreen() {
  const t = useT();
  const errorText = useErrorText();
  const { search } = useLocation();
  const { language } = useLanguage();
  const registration = useRegister();
  const { register, handleSubmit, formState } = useForm({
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
    <AuthPage>
      <form
        noValidate
        onSubmit={handleSubmit((values) =>
          // The language the visitor is reading; the header has the switch.
          registration.mutate({ ...values, language }),
        )}
        className="flex flex-col gap-4"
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
        <Button type="submit" fullWidth loading={pending}>
          {t('auth.createAccount')}
        </Button>
        <p className="text-base">
          {t('auth.haveAccount')} {loginLink(t('auth.login'))}
        </p>
      </form>
    </AuthPage>
  );
}
