import type { PublicUser, RequestDTO, RequestEventDTO } from '@/types';

export function buildUser(overrides: Partial<PublicUser> = {}): PublicUser {
  return {
    id: 'user-1',
    name: 'Dev User',
    email: 'dev@devportal.local',
    ...overrides,
  };
}

export function buildRequest(overrides: Partial<RequestDTO> = {}): RequestDTO {
  const author = overrides.author ?? buildUser();
  return {
    id: 'req-1',
    title: 'Corrigir erro de autenticação',
    description: 'Descrição detalhada da solicitação de correção.',
    type: 'bug_fix',
    status: 'pending',
    prUrl: null,
    attachmentS3: null,
    authorId: author.id,
    author,
    assigneeId: null,
    assignee: null,
    createdAt: '2026-12-10T15:00:00.000Z',
    updatedAt: '2026-12-10T15:00:00.000Z',
    ...overrides,
  };
}

export function buildRequestEvent(overrides: Partial<RequestEventDTO> = {}): RequestEventDTO {
  return {
    id: 'evt-1',
    requestId: 'req-1',
    eventType: 'status_change',
    payload: { from: null, to: 'pending' },
    createdAt: '2026-12-10T15:00:00.000Z',
    ...overrides,
  };
}
