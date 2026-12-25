import { ImageOff } from 'lucide-react';
import type { Photo } from '@/shared/domain/schemas';
import { thumbnailUrl } from '@/shared/utils/photo';

/** Square list thumbnail. Decorative: the card text says what it is. */
export function CardPhoto({ photo, small }: { photo: Photo | undefined; small?: boolean }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-button)] bg-line text-muted ${
        small ? 'size-14' : 'size-20'
      }`}
    >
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
