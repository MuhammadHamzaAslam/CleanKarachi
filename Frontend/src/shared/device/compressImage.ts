export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_SIDE_PX = 1600;
const QUALITIES = [0.82, 0.7, 0.55, 0.4];

export class PhotoError extends Error {
  readonly reason: 'unreadable' | 'too-large';

  constructor(reason: 'unreadable' | 'too-large') {
    super(reason);
    this.name = 'PhotoError';
    this.reason = reason;
  }
}

/**
 * Resizes to at most 1600 px and re-encodes as JPEG, which also drops metadata.
 * The backend still checks and strips every upload itself.
 */
export async function compressImage(file: File): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new PhotoError('unreadable');
  }

  const scale = Math.min(1, MAX_SIDE_PX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close();
    throw new PhotoError('unreadable');
  }
  // JPEG has no transparency; without this, clear areas turn black.
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of QUALITIES) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality),
    );
    if (!blob) throw new PhotoError('unreadable');
    if (blob.size <= MAX_PHOTO_BYTES) {
      return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
    }
  }
  throw new PhotoError('too-large');
}
