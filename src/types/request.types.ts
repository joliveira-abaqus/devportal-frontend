import type { PaginationQuery } from './api';
import type { PublicUser } from './user.types';

export const REQUEST_TYPES = ['bug_fix', 'feature', 'migration'] as const;
export type RequestType = (typeof REQUEST_TYPES)[number];

export const REQUEST_STATUSES = ['pending', 'in_progress', 'review', 'done', 'failed'] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_TRANSITIONS: Record<RequestStatus, readonly RequestStatus[]> = {
  pending: ['in_progress', 'failed'],
  in_progress: ['review', 'failed'],
  review: ['done', 'failed'],
  done: [],
  failed: [],
};

export const REQUEST_EVENT_TYPES = [
  'status_change',
  'assigned',
  'comment',
  'pr_linked',
  'file_attached',
] as const;
export type RequestEventType = (typeof REQUEST_EVENT_TYPES)[number];

export interface EventUser {
  id: string;
  name: string;
}

export interface StatusChangePayload {
  from: RequestStatus | null;
  to: RequestStatus;
}

export interface AssignedPayload {
  from: EventUser | null;
  to: EventUser | null;
  by: EventUser | null;
}

export interface PrLinkedPayload {
  prUrl: string;
}

export type RequestEventPayload =
  | StatusChangePayload
  | AssignedPayload
  | PrLinkedPayload
  | Record<string, unknown>
  | null;

export interface RequestEventDTO {
  id: string;
  requestId: string;
  eventType: RequestEventType;
  payload: RequestEventPayload;
  createdAt: string;
}

/** Alias de compatibilidade */
export type RequestEvent = RequestEventDTO;

export interface RequestDTO {
  id: string;
  title: string;
  description: string;
  type: RequestType;
  status: RequestStatus;
  prUrl: string | null;
  attachmentS3: string | null;
  authorId: string;
  author?: PublicUser;
  assigneeId: string | null;
  assignee?: PublicUser | null;
  attachmentUrl?: string;
  attachmentName?: string;
  events?: RequestEventDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface RequestWithEventsDTO extends RequestDTO {
  events: RequestEventDTO[];
}

/** Alias de compatibilidade usado pelos componentes e hooks existentes */
export type Request = RequestDTO;

export interface CreateRequestInput {
  title: string;
  description: string;
  type: RequestType;
  attachmentS3?: string;
  assigneeId?: string | null;
}

export type CreateRequestPayload = CreateRequestInput;

export interface UpdateRequestInput {
  status?: RequestStatus;
  prUrl?: string;
}

export interface AssignRequestInput {
  assigneeId: string | null;
}

export type AssignRequestPayload = AssignRequestInput;

export interface ListRequestsQuery extends PaginationQuery {
  author?: 'me' | string;
  assignee?: 'me' | string;
  status?: RequestStatus;
  type?: RequestType;
}
