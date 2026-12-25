import { FlaskConical } from 'lucide-react';
import { useT } from '@/shared/i18n';
import { Badge } from './Badge';

/** Sample places and simulated heat must never look real (Section 5.5). */
export function DemoTag({ simulated = false }: { simulated?: boolean }) {
  const t = useT();
  return (
    <Badge tone="yellow" icon={<FlaskConical className="size-3.5" aria-hidden="true" />}>
      {t(simulated ? 'heat.simulated' : 'common.demo')}
    </Badge>
  );
}
