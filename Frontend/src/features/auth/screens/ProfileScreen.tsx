import { LogOut } from 'lucide-react';
import { useState } from 'react';
import { useLanguage, useT } from '@/shared/i18n';
import { Button, ChipGroup, PageHeader, Panel } from '@/shared/ui';
import { useAuth } from '../context';

/** S12. The backend has no profile update, so there is no edit button. */
export function ProfileScreen() {
  const t = useT();
  const { language, setLanguage } = useLanguage();
  const { user, signOut } = useAuth();
  const [leaving, setLeaving] = useState(false);
  if (!user) return null;

  const rows = [
    { label: t('auth.name'), value: user.name },
    { label: t('auth.email'), value: user.email },
    { label: t('profile.role'), value: t(`role.${user.role}`) },
  ];

  return (
    <div className="flex max-w-4xl flex-col gap-5">
      <PageHeader title={t('profile.title')} />
      <Panel flush title={t('profile.account')}>
        <dl className="divide-y divide-line">
          {rows.map((row) => (
            <div
              key={row.label}
              className="grid gap-x-6 px-4 py-4 sm:grid-cols-[14rem_1fr] lg:px-5"
            >
              <dt className="text-muted">{row.label}</dt>
              <dd className="break-words font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <div className="grid gap-5 md:grid-cols-2">
        <Panel title={t('auth.language')}>
          <ChipGroup
            label={t('auth.language')}
            value={language}
            onChange={setLanguage}
            options={[
              { value: 'roman-ur', label: t('nav.languageRomanUrdu') },
              { value: 'en', label: t('nav.languageEnglish') },
            ]}
          />
        </Panel>
        <Panel title={t('profile.session')}>
          <div className="flex flex-col items-start gap-3">
            <p className="text-muted">{t('profile.sessionHint')}</p>
            <Button
              variant="secondary"
              loading={leaving}
              onClick={() => {
                setLeaving(true);
                void signOut();
              }}
            >
              <LogOut className="size-5" aria-hidden="true" />
              {t('profile.logout')}
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
