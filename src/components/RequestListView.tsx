'use client';

import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import ErrorAlert from '@/components/ui/ErrorAlert';
import LoadingState from '@/components/ui/LoadingState';
import RequestTable from '@/components/RequestTable';
import RequestFilters from '@/components/RequestFilters';
import { useRequestFilters } from '@/hooks/useRequestFilters';
import { useRequests } from '@/hooks/useRequests';

export interface RequestListViewProps {
  title: string;
  description: string;
  scope: 'author' | 'assignee';
  emptyMessage: string;
}

export default function RequestListView({
  title,
  description,
  scope,
  emptyMessage,
}: RequestListViewProps): React.ReactElement {
  const { requests, isLoading, error, refetch } = useRequests({ [scope]: 'me', limit: 100 });
  const { filters, setFilters, filteredRequests } = useRequestFilters(requests);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{title}</h1>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{description}</p>
        </div>
        <Link href="/requests/new">
          <Button size="sm">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nova solicitação
          </Button>
        </Link>
      </div>

      <div className="flex items-center justify-between gap-4">
        <RequestFilters value={filters} onChange={setFilters} />
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {filteredRequests.length} de {requests.length} solicitações
        </span>
      </div>

      {isLoading ? (
        <LoadingState variant="table" label={`Carregando ${title.toLowerCase()}...`} />
      ) : error ? (
        <ErrorAlert message={error} onRetry={refetch} />
      ) : (
        <RequestTable requests={filteredRequests} emptyMessage={emptyMessage} ariaLabel={title} />
      )}
    </div>
  );
}
