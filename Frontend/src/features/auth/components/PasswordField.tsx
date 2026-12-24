import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useT } from '@/shared/i18n';
import { TextField, type TextFieldProps } from '@/shared/ui';

export function PasswordField(props: Omit<TextFieldProps, 'type' | 'label'>) {
  const t = useT();
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="flex flex-col">
      <TextField {...props} label={t('auth.password')} type={visible ? 'text' : 'password'} />
      <button
        type="button"
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
        className="inline-flex min-h-12 cursor-pointer items-center gap-2 self-start pr-3 text-sm font-semibold text-green"
      >
        <Icon className="size-4" aria-hidden="true" />
        {t(visible ? 'auth.hidePassword' : 'auth.showPassword')}
      </button>
    </div>
  );
}
