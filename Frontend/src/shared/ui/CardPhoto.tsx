import { ImageOff } from 'lucide-react';
import type { Photo } from '@/shared/domain/schemas';
import { thumbnailUrl } from '@/shared/utils/photo';

/** Square list thumbnail. Decorative: the card text says what it is. */
export function CardPhoto({ photo }: { photo: Photo | undefined }) {
  return (
    <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-button)] bg-line text-muted">
      {photo ? (
        <img
          src={thumbnailUrl(photo.url, 200)}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
      ) : (
        <ImageOff className="size-6" aria-hidden="true" />
      )}
    </span>
  );
}
