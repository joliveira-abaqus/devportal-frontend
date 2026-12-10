'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ErrorAlert from '@/components/ui/ErrorAlert';

interface RequestsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RequestsError({ error, reset }: RequestsErrorProps): React.ReactElement {
  useEffect(() => {
    console.error('Erro nas páginas de solicitações:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-900">
      <div className="w-full max-w-lg space-y-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Dashboard
        </Link>
        <ErrorAlert
          variant="card"
          title="Erro ao carregar solicitação"
          message={error.message || 'Não foi possível carregar os dados da solicitação.'}
          onRetry={reset}
        />
      </div>
    </div>
  );
}
