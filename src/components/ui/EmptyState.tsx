import { cn } from '@/lib/utils';

export interface EmptyStateProps {
  message: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/** Estado vazio padronizado para listas e seções sem registros */
export default function EmptyState({
  message,
  icon,
  action,
  className,
}: EmptyStateProps): React.ReactElement {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-white px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400',
        className,
      )}
    >
      {icon && <div className="mb-2 text-gray-400 dark:text-gray-500">{icon}</div>}
      <p>{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
