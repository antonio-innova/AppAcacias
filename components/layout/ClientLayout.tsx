'use client';

import { Suspense } from 'react';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SmartLoadingSpinner } from '@/components/ui/SmartLoadingSpinner';

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={
        <SmartLoadingSpinner 
          fullScreen 
          text="Cargando aplicación..." 
          operationId="app-init"
          showConnectionStatus={true}
        />
      }>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}


