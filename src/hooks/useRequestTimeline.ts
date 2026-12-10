'use client';

import { useMemo } from 'react';
import {
  REQUEST_STATUSES,
  type AssignedPayload,
  type EventUser,
  type PrLinkedPayload,
  type RequestEventDTO,
  type RequestEventPayload,
  type RequestEventType,
  type RequestStatus,
  type StatusChangePayload,
} from '@/types';
import { formatDate, requestStatusLabels } from '@/lib/utils';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRequestStatus(value: unknown): value is RequestStatus {
  return typeof value === 'string' && (REQUEST_STATUSES as readonly string[]).includes(value);
}

function isEventUser(value: unknown): value is EventUser {
  return isRecord(value) && typeof value.id === 'string' && typeof value.name === 'string';
}

function parseStatusChangePayload(payload: RequestEventPayload): StatusChangePayload | null {
  if (!isRecord(payload) || !isRequestStatus(payload.to)) {
    return null;
  }
  const from = payload.from === null || payload.from === undefined
    ? null
    : isRequestStatus(payload.from)
      ? payload.from
      : null;

  return { from, to: payload.to };
}

function parseAssignedPayload(payload: RequestEventPayload): AssignedPayload | null {
  if (!isRecord(payload)) {
    return null;
  }
  return {
    from: isEventUser(payload.from) ? payload.from : null,
    to: isEventUser(payload.to) ? payload.to : null,
    by: isEventUser(payload.by) ? payload.by : null,
  };
}

function parsePrLinkedPayload(payload: RequestEventPayload): PrLinkedPayload | null {
  if (!isRecord(payload) || typeof payload.prUrl !== 'string' || !payload.prUrl) {
    return null;
  }
  return { prUrl: payload.prUrl };
}

function statusLabel(status: RequestStatus | null): string {
  return status ? requestStatusLabels[status] ?? status : '—';
}

/** Texto legível de um evento a partir de `eventType` + `payload` da API */
export function describeRequestEvent(event: RequestEventDTO): string {
  switch (event.eventType) {
    case 'status_change': {
      const payload = parseStatusChangePayload(event.payload);
      if (!payload?.from) {
        return `Solicitação criada como ${statusLabel(payload?.to ?? 'pending')}`;
      }
      return `Status alterado de ${statusLabel(payload.from)} para ${statusLabel(payload.to)}`;
    }
    case 'assigned': {
      const payload = parseAssignedPayload(event.payload);
      const by = payload?.by?.name ?? 'Alguém';
      if (!payload?.to) {
        return `${by} removeu a delegação de ${payload?.from?.name ?? '—'}`;
      }
      if (!payload.from) {
        return `${by} delegou para ${payload.to.name}`;
      }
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

export interface TimelineItem {
  id: string;
  eventType: RequestEventType;
  description: string;
  formattedDate: string;
  prUrl?: string;
  assignedTo: EventUser | null;
}

export interface UseRequestTimelineReturn {
  items: TimelineItem[];
  isEmpty: boolean;
}

/** Normaliza e formata eventos da solicitação para renderização na timeline */
export function useRequestTimeline(events?: RequestEventDTO[]): UseRequestTimelineReturn {
  const items = useMemo<TimelineItem[]>(() => {
    if (!events || events.length === 0) {
      return [];
    }

    return events.map((event) => {
      const prUrl =
        event.eventType === 'pr_linked'
          ? parsePrLinkedPayload(event.payload)?.prUrl
          : undefined;
      const assignedTo =
        event.eventType === 'assigned'
          ? parseAssignedPayload(event.payload)?.to ?? null
          : null;

      return {
        id: event.id,
        eventType: event.eventType,
        description: describeRequestEvent(event),
        formattedDate: formatDate(event.createdAt),
        prUrl,
        assignedTo,
      };
    });
  }, [events]);

  return {
    items,
    isEmpty: items.length === 0,
  };
}
