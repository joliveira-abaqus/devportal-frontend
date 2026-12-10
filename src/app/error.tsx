'use client';

import { useEffect } from 'react';
import ErrorAlert from '@/components/ui/ErrorAlert';

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorBoundaryProps): React.ReactElement {
  useEffect(() => {
    console.error('Erro inesperado na aplicação:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
      <div className="w-full max-w-md">
        <ErrorAlert
          variant="card"
          title="Algo deu errado"
          message={error.message || 'Ocorreu um erro inesperado ao renderizar esta página.'}
          onRetry={reset}
        />
      </div>
    </div>
  );
}
