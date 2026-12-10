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
import type {
  AssignedPayload,
  PrLinkedPayload,
  RequestEvent,
  RequestStatus,
  StatusChangePayload,
} from '@/types';
import { formatDate, requestStatusLabels } from '@/lib/utils';

interface RequestTimelineProps {
  events?: RequestEvent[];
}

const eventIcons: Record<string, React.ElementType> = {
  status_change: RefreshCw,
  assigned: UserPlus,
  comment: MessageSquare,
  pr_linked: GitPullRequest,
  file_attached: Paperclip,
};

const eventColors: Record<string, string> = {
  status_change: 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400',
  assigned: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400',
  comment: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
  pr_linked: 'bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400',
  file_attached: 'bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400',
};

function statusLabel(status: RequestStatus | null): string {
  return status ? requestStatusLabels[status] ?? status : '—';
}

/** Texto legível de um evento a partir de `eventType` + `payload` da API */
export function describeEvent(event: RequestEvent): string {
  switch (event.eventType) {
    case 'status_change': {
      const payload = event.payload as StatusChangePayload | null;
      if (!payload?.from) return `Solicitação criada como ${statusLabel(payload?.to ?? 'pending')}`;
      return `Status alterado de ${statusLabel(payload.from)} para ${statusLabel(payload.to)}`;
    }
    case 'assigned': {
      const payload = event.payload as AssignedPayload | null;
      const by = payload?.by?.name ?? 'Alguém';
      if (!payload?.to) return `${by} removeu a delegação de ${payload?.from?.name ?? '—'}`;
      if (!payload.from) return `${by} delegou para ${payload.to.name}`;
      return `${by} redelegou de ${payload.from.name} para ${payload.to.name}`;
    }
    case 'pr_linked':
      return 'Pull request vinculado';
    case 'comment':
      return 'Comentário adicionado';
    case 'file_attached':
      return 'Arquivo anexado';
    default:
      return 'Evento registrado';
  }
}

export default function RequestTimeline({ events }: RequestTimelineProps) {
  if (!events || events.length === 0) {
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
        {events.map((event, idx) => {
          const Icon = eventIcons[event.eventType] || CheckCircle;
          const colorClass = eventColors[event.eventType] || 'bg-gray-100 text-gray-600';
          const isLast = idx === events.length - 1;
          const prUrl =
            event.eventType === 'pr_linked' ? (event.payload as PrLinkedPayload | null)?.prUrl : undefined;
          const assignedTo =
            event.eventType === 'assigned' ? (event.payload as AssignedPayload | null)?.to : null;

          return (
            <li key={event.id} data-event-type={event.eventType}>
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
                      <p className="text-sm text-gray-700 dark:text-gray-300">{describeEvent(event)}</p>
                      {assignedTo && (
                        <UserAvatar
                          name={assignedTo.name}
                          id={assignedTo.id}
                          size="xs"
                          showName
                          className="mt-1"
                        />
                      )}
                      {prUrl && (
                        <a
                          href={prUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline"
                        >
                          <GitPullRequest className="h-3 w-3" />
                          Ver Pull Request
                        </a>
                      )}
                    </div>
                    <div className="whitespace-nowrap text-right text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(event.createdAt)}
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
