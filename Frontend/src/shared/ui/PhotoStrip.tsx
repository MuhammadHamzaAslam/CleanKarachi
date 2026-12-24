import { useState } from 'react';
import type { Photo } from '@/shared/domain/schemas';
import { useT } from '@/shared/i18n';
import { thumbnailUrl } from '@/shared/utils/photo';
import { Sheet } from './Sheet';

/** Photo thumbnails; a tap opens the full picture. */
export function PhotoStrip({ photos, label }: { photos: Photo[]; label: string }) {
  const t = useT();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const openPhoto = openIndex === null ? undefined : photos[openIndex];
  if (photos.length === 0) return null;

  const name = (index: number) => t('photo.numbered', { label, number: index + 1 });

  return (
    <>
      <ul className="grid grid-cols-3 gap-2">
        {photos.map((photo, index) => (
          <li key={photo.url} className={photos.length === 1 ? 'col-span-3' : undefined}>
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={t('photo.open', { name: name(index) })}
              className={`block w-full cursor-pointer overflow-hidden rounded-[var(--radius-button)] border border-line bg-line ${
                photos.length === 1 ? 'aspect-video' : 'aspect-square'
              }`}
            >
              <img
                src={thumbnailUrl(photo.url, photos.length === 1 ? 1200 : 400)}
                alt=""
                loading="lazy"
                className="size-full object-cover"
              />
            </button>
          </li>
        ))}
      </ul>
      <Sheet
        open={openPhoto !== undefined}
        title={openIndex === null ? label : name(openIndex)}
        onClose={() => setOpenIndex(null)}
      >
        {openPhoto && openIndex !== null ? (
          <img
            src={openPhoto.url}
            alt={name(openIndex)}
            className="max-h-[70dvh] w-full rounded-[var(--radius-button)] object-contain"
          />
        ) : null}
      </Sheet>
    </>
  );
}
