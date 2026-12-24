import { Camera, ImagePlus, Loader2, X } from 'lucide-react';
import { useCallback, useId, useState } from 'react';
import type { ChangeEvent } from 'react';
import { compressImage, PhotoError } from '@/shared/device/compressImage';
import { useT } from '@/shared/i18n';
import { buttonClasses } from './buttonClasses';
import { FieldError } from './FieldError';

const ACCEPT = 'image/jpeg,image/png,image/webp';

function Thumbnail({ file, alt }: { file: File; alt: string }) {
  // The object URL lives exactly as long as the image element.
  const attach = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image) return;
      const url = URL.createObjectURL(file);
      image.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  return <img ref={attach} alt={alt} className="size-full object-cover" />;
}

type PhotoInputProps = {
  label: string;
  hint?: string;
  value: File[];
  onChange: (photos: File[]) => void;
  max?: number;
  error?: string | undefined;
  disabled?: boolean;
};

/** Camera or gallery. Photos are resized before they are handed to the form (Section 11.2). */
export function PhotoInput({
  label,
  hint,
  value,
  onChange,
  max = 3,
  error,
  disabled = false,
}: PhotoInputProps) {
  const t = useT();
  const labelId = useId();
  const [processing, setProcessing] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const locked = disabled || processing || value.length >= max;

  const addPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const selected = Array.from(input.files ?? []);
    input.value = ''; // Lets the same file be chosen again.
    if (selected.length === 0) return;

    const free = max - value.length;
    setProblem(selected.length > free ? t('photo.tooMany', { max }) : null);
    setProcessing(true);
    const added: File[] = [];
    for (const file of selected.slice(0, free)) {
      try {
        added.push(await compressImage(file));
      } catch (caught) {
        setProblem(
          t(
            caught instanceof PhotoError && caught.reason === 'too-large'
              ? 'errors.FILE_TOO_LARGE'
              : 'photo.unreadable',
          ),
        );
      }
    }
    setProcessing(false);
    if (added.length > 0) onChange([...value, ...added]);
  };

  return (
    <div role="group" aria-labelledby={labelId} className="flex flex-col gap-2">
      <p id={labelId} className="text-sm font-semibold text-navy">
        {label}
      </p>
      {value.length > 0 ? (
        <ul className="grid grid-cols-3 gap-2">
          {value.map((file, index) => (
            <li
              key={`${file.name}-${file.lastModified}-${index}`}
              className="relative aspect-square overflow-hidden rounded-[var(--radius-button)] border border-line bg-line"
            >
              <Thumbnail file={file} alt={t('photo.numbered', { label, number: index + 1 })} />
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(value.filter((item) => item !== file))}
                aria-label={t('photo.remove', { number: index + 1 })}
                className="absolute right-0 top-0 inline-flex size-12 cursor-pointer items-start justify-end p-1 disabled:opacity-60"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-navy text-white">
                  <X className="size-4" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="grid grid-cols-2 gap-2">
        {(['camera', 'gallery'] as const).map((source) => {
          const Icon = source === 'camera' ? Camera : ImagePlus;
          return (
            <label
              key={source}
              className={buttonClasses(
                'secondary',
                `has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-green ${
                  locked ? 'pointer-events-none opacity-60' : ''
                }`,
              )}
            >
              {processing ? (
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              ) : (
                <Icon className="size-5" aria-hidden="true" />
              )}
              {t(source === 'camera' ? 'photo.camera' : 'photo.gallery')}
              <input
                type="file"
                accept={ACCEPT}
                disabled={locked}
                onChange={(event) => void addPhotos(event)}
                className="sr-only"
                {...(source === 'camera'
                  ? { capture: 'environment' as const }
                  : { multiple: true })}
              />
            </label>
          );
        })}
      </div>
      {hint ? <p className="text-sm text-muted">{hint}</p> : null}
      <FieldError message={problem ?? error} />
    </div>
  );
}
