'use client';

import Link from 'next/link';
import EmptyState from '@/components/ui/EmptyState';
import StatusBadge from '@/components/StatusBadge';
import UserAvatar from '@/components/UserAvatar';
import type { RequestDTO } from '@/types';
import { formatRelativeDate, requestTypeLabels } from '@/lib/utils';

export interface RequestTableProps {
  requests: RequestDTO[];
  emptyMessage?: string;
  ariaLabel?: string;
}

/** Tabela densa de solicitações, no estilo de sistemas internos */
export default function RequestTable({
  requests,
  emptyMessage = 'Nenhuma solicitação encontrada.',
  ariaLabel,
}: RequestTableProps): React.ReactElement {
  if (requests.length === 0) {
    return <EmptyState message={emptyMessage} />;
  }

  return (
    <div className="overflow-x-auto rounded-md border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
      <table
        className="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-700"
        aria-label={ariaLabel}
      >
        <thead className="bg-gray-50 dark:bg-gray-900/40">
          <tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            <th scope="col" className="px-3 py-2">
              ID
            </th>
            <th scope="col" className="px-3 py-2">
              Título
            </th>
            <th scope="col" className="px-3 py-2">
              Tipo
            </th>
            <th scope="col" className="px-3 py-2">
              Status
            </th>
            <th scope="col" className="px-3 py-2">
              Solicitante
            </th>
            <th scope="col" className="px-3 py-2">
              Responsável
            </th>
            <th scope="col" className="px-3 py-2 text-right">
              Criada
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
          {requests.map((request) => (
            <tr key={request.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/40">
              <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-gray-400">
                #{request.id.slice(-6).toUpperCase()}
              </td>
              <td className="max-w-xs px-3 py-2">
                <Link
                  href={`/requests/${request.id}`}
                  className="block truncate font-medium text-gray-900 hover:text-brand-700 hover:underline dark:text-gray-100 dark:hover:text-brand-300"
                >
                  {request.title}
                </Link>
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-gray-600 dark:text-gray-300">
                {requestTypeLabels[request.type] ?? request.type}
              </td>
              <td className="whitespace-nowrap px-3 py-2">
                <StatusBadge status={request.status} />
              </td>
              <td className="whitespace-nowrap px-3 py-2">
                {request.author ? (
                  <UserAvatar name={request.author.name} id={request.author.id} size="xs" showName />
                ) : (
                  <span className="text-gray-400">—</span>
                )}
              </td>
              <td className="whitespace-nowrap px-3 py-2">
                {request.assignee ? (
                  <UserAvatar
                    name={request.assignee.name}
                    id={request.assignee.id}
                    size="xs"
                    showName
                  />
                ) : (
                  <span className="text-xs italic text-gray-400">Não delegada</span>
                )}
              </td>
              <td className="whitespace-nowrap px-3 py-2 text-right text-xs text-gray-500 dark:text-gray-400">
                {formatRelativeDate(request.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
