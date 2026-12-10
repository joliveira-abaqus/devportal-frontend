'use client';

import { useState } from 'react';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import RequestTable from '@/components/RequestTable';
import RequestFilters, { applyRequestFilters, type RequestFilterValues } from '@/components/RequestFilters';
import { useRequests } from '@/hooks/useRequests';

interface RequestListViewProps {
  title: string;
  description: string;
  scope: 'author' | 'assignee';
  emptyMessage: string;
}

export default function RequestListView({ title, description, scope, emptyMessage }: RequestListViewProps) {
  const [filters, setFilters] = useState<RequestFilterValues>({ status: '', type: '' });
  const { requests, isLoading, error } = useRequests({ [scope]: 'me', limit: 100 });
  const filtered = applyRequestFilters(requests, filters);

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
          {filtered.length} de {requests.length} solicitações
        </span>
      </div>

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-md bg-white dark:bg-gray-800" />
      ) : error ? (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-400">{error}</div>
      ) : (
        <RequestTable requests={filtered} emptyMessage={emptyMessage} ariaLabel={title} />
      )}
    </div>
  );
}
