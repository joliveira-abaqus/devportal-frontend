'use client';

import { useEffect } from 'react';
import ErrorAlert from '@/components/ui/ErrorAlert';

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps): React.ReactElement {
  useEffect(() => {
    console.error('Erro no dashboard:', error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl py-8">
      <ErrorAlert
        variant="card"
        title="Não foi possível carregar o dashboard"
        message={error.message || 'Ocorreu um erro ao carregar as solicitações.'}
        onRetry={reset}
      />
    </div>
  );
}
