import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { useErrorText } from '@/shared/api/useErrorText';
import { fieldMessage, useT } from '@/shared/i18n';
import { Button, FormAlert, TextField } from '@/shared/ui';
import { AuthPage } from '../components/AuthPage';
import { PasswordField } from '../components/PasswordField';
import { useLogin } from '../hooks';
import { loginFormSchema } from '../schemas';

/** S01. After login, the GuestOnly guard moves on to `next` or the role home. */
export function LoginScreen() {
  const t = useT();
  const errorText = useErrorText();
  const { search } = useLocation();
  const login = useLogin();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors } = formState;

  return (
    <AuthPage>
      <form
        noValidate
        onSubmit={handleSubmit((values) => login.mutate(values))}
        className="flex flex-col gap-4"
      >
        <h1>{t('auth.loginTitle')}</h1>
        {login.isError ? <FormAlert>{errorText(login.error)}</FormAlert> : null}
        <TextField
          label={t('auth.email')}
          type="email"
          inputMode="email"
          autoComplete="username"
          disabled={login.isPending}
          error={fieldMessage(t, errors.email?.message)}
          {...register('email')}
        />
        <PasswordField
          autoComplete="current-password"
          disabled={login.isPending}
          error={fieldMessage(t, errors.password?.message)}
          {...register('password')}
        />
        <Button type="submit" fullWidth loading={login.isPending}>
          {t('auth.login')}
        </Button>
        <p className="text-base">
          {t('auth.noAccount')}{' '}
          <Link
            to={{ pathname: '/register', search }}
            className="inline-flex min-h-12 items-center font-semibold text-green underline"
          >
            {t('auth.createAccount')}
          </Link>
        </p>
      </form>
    </AuthPage>
  );
}
