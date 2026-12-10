export type RequestType = 'bug_fix' | 'feature' | 'migration';

export type RequestStatus = 'pending' | 'in_progress' | 'review' | 'done' | 'failed';

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

/** Usuário resumido retornado por `GET /users` e nas relações author/assignee */
export interface UserSummary {
  id: string;
  name: string;
  email: string;
}

export type RequestEventType = 'status_change' | 'assigned' | 'comment' | 'pr_linked' | 'file_attached';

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

export interface RequestEvent {
  id: string;
  requestId: string;
  eventType: RequestEventType;
  payload: StatusChangePayload | AssignedPayload | PrLinkedPayload | Record<string, unknown> | null;
  createdAt: string;
}

export interface Request {
  id: string;
  title: string;
  description: string;
  type: RequestType;
  status: RequestStatus;
  authorId: string;
  author?: UserSummary;
  assigneeId: string | null;
  assignee?: UserSummary | null;
  attachmentUrl?: string;
  attachmentName?: string;
  prUrl?: string;
  events?: RequestEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequestPayload {
  title: string;
  description: string;
  type: RequestType;
  assigneeId?: string;
  file?: File;
}

export interface AssignRequestPayload {
  assigneeId: string | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
