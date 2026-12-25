import { useMutation } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useErrorText } from '@/shared/api/useErrorText';
import type { Recyclable } from '@/shared/domain/recyclable';
import { RecyclableList } from '@/shared/domain/RecyclableList';
import { useT } from '@/shared/i18n';
import { Badge, Button, ChipGroup } from '@/shared/ui';
import { detectRecyclables } from '../api';

type RecyclablesCardProps = {
  /** Give the card a new key when the photos change, so an old answer disappears. */
  photos: File[];
  value: Recyclable[] | null;
  onChange: (items: Recyclable[] | null) => void;
};

/** Section 9.1. Runs only on request and never holds up the report. */
export function RecyclablesCard({ photos, value, onChange }: RecyclablesCardProps) {
  const t = useT();
  const errorText = useErrorText();
  const [photoIndex, setPhotoIndex] = useState(0);
  const detection = useMutation({ mutationFn: detectRecyclables, onSuccess: onChange });
  const photo = photos[photoIndex];

  return (
    <section
      aria-label={t('ai.title')}
      className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-dashed border-muted/50 bg-ice p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t('ai.title')}</h3>
        <Badge tone="navy" icon={<Sparkles className="size-3.5" aria-hidden="true" />}>
          {t('ai.label')}
        </Badge>
      </div>
      {photos.length > 1 ? (
        <ChipGroup
          label={t('ai.whichPhoto')}
          value={String(photoIndex)}
          onChange={(index) => {
            setPhotoIndex(Number(index));
            onChange(null);
          }}
          options={photos.map((_, index) => ({
            value: String(index),
            label: t('photo.short', { number: index + 1 }),
          }))}
        />
      ) : null}
      {value && value.length > 0 ? <RecyclableList items={value} /> : null}
      <p role="status" className="text-sm">
        {value?.length === 0 ? t('ai.none') : null}
        {value && value.length > 0 ? t('ai.attached') : null}
        {detection.isError ? errorText(detection.error) : null}
      </p>
      <Button
        variant="secondary"
        className="self-start"
        disabled={!photo}
        loading={detection.isPending}
        onClick={() => {
          onChange(null);
          if (photo) detection.mutate(photo);
        }}
      >
        {t(photo ? (value ? 'ai.again' : 'ai.detect') : 'ai.needPhoto')}
      </Button>
    </section>
  );
}
