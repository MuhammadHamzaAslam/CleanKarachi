import type { InfiniteData } from '@tanstack/react-query';
import type { Page } from './parse';

export function nextPage<T>(last: Page<T>): number | undefined {
  return last.meta.hasMore ? last.meta.page + 1 : undefined;
}

/** Joins loaded pages. An item that moved between pages meanwhile appears once. */
export function flattenPages<T extends { id: string }>(
  data: InfiniteData<Page<T>> | undefined,
): T[] {
  const byId = new Map<string, T>();
  data?.pages.forEach((page) =>
    page.items.forEach((item) => {
      if (!byId.has(item.id)) byId.set(item.id, item);
    }),
  );
  return [...byId.values()];
}
