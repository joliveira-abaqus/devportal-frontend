'use client';

import {
  CheckCircle,
  Clock,
  GitPullRequest,
  MessageSquare,
  Paperclip,
  RefreshCw,
  UserPlus,
} from 'lucide-react';
import UserAvatar from '@/components/UserAvatar';
import { describeRequestEvent, useRequestTimeline } from '@/hooks/useRequestTimeline';
import type { RequestEventDTO, RequestEventType } from '@/types';

export interface RequestTimelineProps {
  events?: RequestEventDTO[];
}

const eventIcons: Record<RequestEventType, React.ElementType> = {
  status_change: RefreshCw,
  assigned: UserPlus,
  comment: MessageSquare,
  pr_linked: GitPullRequest,
  file_attached: Paperclip,
};

const eventColors: Record<RequestEventType, string> = {
  status_change: 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400',
  assigned: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400',
  comment: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
  pr_linked: 'bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400',
  file_attached: 'bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400',
};

/** Reexportação para compatibilidade com consumidores existentes */
export const describeEvent = describeRequestEvent;

export default function RequestTimeline({ events }: RequestTimelineProps): React.ReactElement {
  const { items, isEmpty } = useRequestTimeline(events);

  if (isEmpty) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-gray-500 dark:text-gray-400">
        <Clock className="h-4 w-4" />
        <span>Nenhum evento registrado ainda.</span>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-6" aria-label="Timeline da solicitação">
        {items.map((item, idx) => {
          const Icon = eventIcons[item.eventType] || CheckCircle;
          const colorClass = eventColors[item.eventType] || 'bg-gray-100 text-gray-600';
          const isLast = idx === items.length - 1;

          return (
            <li key={item.id} data-event-type={item.eventType}>
              <div className="relative pb-6">
                {!isLast && (
                  <span
                    className="absolute left-3.5 top-7 -ml-px h-full w-px bg-gray-200 dark:bg-gray-700"
                    aria-hidden="true"
                  />
                )}
                <div className="relative flex gap-3">
                  <span
                    className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full ${colorClass}`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="flex min-w-0 flex-1 justify-between gap-4 pt-1">
                    <div className="min-w-0">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{item.description}</p>
                      {item.assignedTo && (
                        <UserAvatar
                          name={item.assignedTo.name}
                          id={item.assignedTo.id}
                          size="xs"
                          showName
                          className="mt-1"
                        />
                      )}
                      {item.prUrl && (
                        <a
                          href={item.prUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline dark:text-brand-400"
                        >
                          <GitPullRequest className="h-3 w-3" />
                          Ver Pull Request
                        </a>
                      )}
                    </div>
                    <div className="whitespace-nowrap text-right text-xs text-gray-500 dark:text-gray-400">
                      {item.formattedDate}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
