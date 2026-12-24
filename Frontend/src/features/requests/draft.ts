import { z } from 'zod';
import { categorySchema } from '@/shared/domain/schemas';

const STORAGE_KEY = 'saaf-karachi.report-draft';

const draftSchema = z.object({
  /** Sent with every attempt, so a retry can never create a second report. */
  clientRequestId: z.uuid(),
  category: categorySchema.nullable(),
  description: z.string(),
  address: z.string(),
});

export type ReportDraft = z.infer<typeof draftSchema>;

/** crypto.randomUUID is missing on plain-HTTP pages, such as a phone opening a LAN address. */
function createId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

/** Text only. Photos and coordinates are never stored. */
export function loadDraft(): ReportDraft {
  try {
    const stored = draftSchema.safeParse(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? ''));
    if (stored.success) return stored.data;
  } catch {
    // No draft, or storage is blocked.
  }
  return { clientRequestId: createId(), category: null, description: '', address: '' };
}

export function saveDraft(draft: ReportDraft): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // The form still works without a stored draft.
  }
}

export function clearDraft(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was stored.
  }
}
