'use client';

import Link from 'next/link';
import { Calendar, UserRound } from 'lucide-react';
import Card from '@/components/ui/Card';
import StatusBadge from '@/components/StatusBadge';
import UserAvatar from '@/components/UserAvatar';
import type { RequestDTO } from '@/types';
import { formatRelativeDate, requestTypeLabels } from '@/lib/utils';

export interface RequestCardProps {
  request: RequestDTO;
}

export default function RequestCard({ request }: RequestCardProps): React.ReactElement {
  return (
    <Link href={`/requests/${request.id}`} className="block" data-testid="request-card">
      <Card className="p-4 transition-colors hover:border-brand-300 dark:hover:border-brand-700">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
            {request.title}
          </h3>
          <StatusBadge status={request.status} />
        </div>

        <p className="mt-1 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
          {request.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
          <span className="rounded border border-gray-200 px-1.5 py-0.5 font-medium text-gray-600 dark:border-gray-600 dark:text-gray-300">
            {requestTypeLabels[request.type] ?? request.type}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {formatRelativeDate(request.createdAt)}
          </span>
          {request.author && (
            <span className="inline-flex items-center gap-1">
              <UserRound className="h-3 w-3" />
              {request.author.name}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-700">
          <span className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
            Responsável
          </span>
          {request.assignee ? (
            <UserAvatar
              name={request.assignee.name}
              id={request.assignee.id}
              size="xs"
              showName
              className="max-w-[60%]"
            />
          ) : (
            <span className="text-xs italic text-gray-400">Não delegada</span>
          )}
        </div>
      </Card>
    </Link>
  );
}
