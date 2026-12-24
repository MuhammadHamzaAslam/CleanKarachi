import { LogOut } from 'lucide-react';
import { useLanguage, useT } from '@/shared/i18n';
import { Button, Card, ChipGroup } from '@/shared/ui';
import { useAuth } from '../context';

/** S12. The backend has no profile update, so there is no edit button. */
export function ProfileScreen() {
  const t = useT();
  const { language, setLanguage } = useLanguage();
  const { user, isCitizen, signOut } = useAuth();
  if (!user) return null;

  const rows = [
    { label: t('auth.name'), value: user.name },
    { label: t('auth.email'), value: user.email },
    { label: t('profile.role'), value: t(`role.${user.role}`) },
  ];

  return (
    <section className="flex flex-col gap-4">
      <h1>{t('profile.title')}</h1>
      {isCitizen ? null : <Card>{t('profile.staffNotice')}</Card>}
      <Card>
        <dl className="flex flex-col divide-y divide-line">
          {rows.map((row) => (
            <div key={row.label} className="py-3 first:pt-0 last:pb-0">
              <dt className="text-sm text-muted">{row.label}</dt>
              <dd className="break-words text-base font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="flex flex-col gap-1.5">
        <h2>{t('auth.language')}</h2>
        <ChipGroup
          label={t('auth.language')}
          value={language}
          onChange={setLanguage}
          options={[
            { value: 'roman-ur', label: t('nav.languageRomanUrdu') },
            { value: 'en', label: t('nav.languageEnglish') },
          ]}
        />
      </div>
      <Button variant="secondary" onClick={signOut}>
        <LogOut className="size-5" aria-hidden="true" />
        {t('profile.logout')}
      </Button>
    </section>
  );
}
