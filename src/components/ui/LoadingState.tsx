import { cn } from '@/lib/utils';

export type LoadingStateVariant = 'cards' | 'table' | 'detail' | 'dashboard' | 'form';

export interface LoadingStateProps {
  variant?: LoadingStateVariant;
  label?: string;
  count?: number;
  className?: string;
}

/** Estado de carregamento padronizado (skeletons acessíveis) para páginas e seções */
export default function LoadingState({
  variant = 'table',
  label = 'Carregando...',
  count = 3,
  className,
}: LoadingStateProps): React.ReactElement {
  if (variant === 'cards') {
    return (
      <div
        role="status"
        aria-label={label}
        className={cn('grid gap-3 md:grid-cols-2 xl:grid-cols-3', className)}
      >
        {Array.from({ length: count }, (_, idx) => (
          <div
            key={idx}
            className="h-36 animate-pulse rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
          />
        ))}
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div role="status" aria-label={label} className={cn('grid gap-6 lg:grid-cols-3', className)}>
        <div className="space-y-6 lg:col-span-2">
          <div className="h-64 animate-pulse rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800" />
          <div className="h-48 animate-pulse rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800" />
        </div>
        <div className="space-y-6">
          <div className="h-52 animate-pulse rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800" />
          <div className="h-40 animate-pulse rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800" />
        </div>
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  if (variant === 'dashboard') {
    return (
      <div role="status" aria-label={label} className={cn('space-y-6', className)}>
        <div className="flex items-center justify-between">
          <div>
            <div className="h-7 w-48 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
            <div className="mt-2 h-4 w-72 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
          </div>
          <div className="h-9 w-36 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-20 animate-pulse rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
            />
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800"
            />
          ))}
        </div>

        <div className="h-48 animate-pulse rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800" />
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  if (variant === 'form') {
    return (
      <div
        role="status"
        aria-label={label}
        className={cn(
          'space-y-4 rounded-lg border border-gray-200 bg-white p-8 shadow-sm dark:border-gray-700 dark:bg-gray-800',
          className,
        )}
      >
        <div className="h-10 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-10 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <div className="h-10 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={label}
      className={cn(
        'h-48 animate-pulse rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800',
        className,
      )}
    >
      <span className="sr-only">{label}</span>
    </div>
  );
}
