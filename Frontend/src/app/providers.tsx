import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/features/auth';
import { queryClient } from '@/shared/api/queryClient';
import { LanguageProvider } from '@/shared/i18n';
import { ToastProvider } from '@/shared/ui';

/** Root providers: server-state cache, language, messages and session. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
