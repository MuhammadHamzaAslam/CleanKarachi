import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { useT } from '@/shared/i18n';
import { Button, Card } from '@/shared/ui';

function ErrorFallback({ onReload }: { onReload: () => void }) {
  const t = useT();
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ice px-4 py-8">
      <Card role="alert" className="flex w-full max-w-md flex-col items-center gap-3 text-center">
        <h1>{t('errorBoundary.title')}</h1>
        <p className="text-base text-muted">{t('errorBoundary.body')}</p>
        <Button onClick={onReload}>{t('errorBoundary.action')}</Button>
      </Card>
    </div>
  );
}

type ErrorBoundaryProps = { children: ReactNode };
type ErrorBoundaryState = { hasError: boolean };

/** Catches render crashes and shows a reload action (Section 8, S13). */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Log only the error type in development. Never log tokens, email or coordinates.
    if (import.meta.env.DEV) {
      console.error('Render error:', error.name, info.componentStack);
    }
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      return <ErrorFallback onReload={this.handleReload} />;
    }
    return this.props.children;
  }
}
