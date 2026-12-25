import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type PageHeaderProps = {
  title: string;
  description?: string | undefined;
  back?: { to: string; label: string };
  badge?: ReactNode;
  actions?: ReactNode;
};

export function PageHeader({ title, description, back, badge, actions }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="flex min-w-0 flex-col gap-1">
        {back ? (
          <Link
            to={back.to}
            className="inline-flex min-h-8 items-center gap-1.5 self-start text-sm font-semibold text-muted hover:text-navy pointer-coarse:min-h-12"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {back.label}
          </Link>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1>{title}</h1>
          {badge}
        </div>
        {description ? <p className="max-w-[70ch] text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
