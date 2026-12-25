import { Recycle, Trash2 } from 'lucide-react';
import { useT } from '@/shared/i18n';
import { cn } from '@/shared/utils/format';
import type { Recyclable } from './recyclable';

/** What the AI suggested. The tip is shown as the server sent it. */
export function RecyclableList({ items }: { items: Recyclable[] }) {
  const t = useT();
  return (
    <ul className="divide-y divide-line">
      {items.map((item, index) => {
        const Icon = item.recyclable ? Recycle : Trash2;
        return (
          <li key={`${item.name}-${index}`} className="flex items-start gap-3 py-3 first:pt-0">
            <Icon
              className={cn(
                'mt-0.5 size-5 shrink-0',
                item.recyclable ? 'text-green' : 'text-muted',
              )}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p>
                <span className="font-semibold">{item.name}</span>, {t(`material.${item.material}`)}
              </p>
              <p
                className={cn(
                  'text-sm font-semibold',
                  item.recyclable ? 'text-green' : 'text-muted',
                )}
              >
                {t(item.recyclable ? 'ai.recyclable' : 'ai.notRecyclable')}
              </p>
              <p className="break-words text-sm text-muted">{item.tip}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
