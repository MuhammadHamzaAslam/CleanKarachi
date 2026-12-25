import { z } from 'zod';
import { apiClient, TIMEOUT_MS } from '@/shared/api/client';
import { ApiError } from '@/shared/api/errors';
import { recyclableSchema, type Recyclable } from '@/shared/domain/recyclable';

const resultSchema = z.object({ items: z.array(recyclableSchema) });

export async function detectRecyclables(photo: File): Promise<Recyclable[]> {
  const form = new FormData();
  form.set('photo', photo, photo.name);
  const { data } = await apiClient.upload('/ai/recyclables', form, { timeoutMs: TIMEOUT_MS.ai });
  const result = resultSchema.safeParse(data);
  // An answer in the wrong shape is as good as none (Section 9.1).
  if (!result.success) throw new ApiError(200, 'AI_UNAVAILABLE', 'Unexpected AI answer');
  return result.data.items;
}
