'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export type ErrorAlertVariant = 'inline' | 'card';

export interface ErrorAlertProps {
  message: string;
  title?: string;
  onRetry?: () => void | Promise<void>;
  retryLabel?: string;
  variant?: ErrorAlertVariant;
  className?: string;
}

/** Estado de erro padronizado com suporte opcional a ação de nova tentativa */
export default function ErrorAlert({
  message,
  title,
  onRetry,
  retryLabel = 'Tentar novamente',
  variant = 'inline',
  className,
}: ErrorAlertProps): React.ReactElement {
  if (variant === 'card') {
    return (
      <div
        role="alert"
        className={cn(
          'flex flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 p-6 text-center dark:border-red-900/60 dark:bg-red-900/20',
          className,
        )}
      >
        <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" aria-hidden="true" />
        {title && (
          <h2 className="mt-2 text-base font-semibold text-red-800 dark:text-red-300">{title}</h2>
        )}
        <p className="mt-1 text-sm text-red-700 dark:text-red-400">{message}</p>
        {onRetry && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-4"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {retryLabel}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start justify-between gap-3 rounded-md border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-900/30 dark:text-red-400',
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
        <div>
          {title && <p className="font-medium text-red-800 dark:text-red-300">{title}</p>}
          <p>{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="flex-shrink-0">
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
