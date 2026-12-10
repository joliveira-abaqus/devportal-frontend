import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ListRequestsQuery } from '@/types';
import { buildRequest } from '@/test/fixtures';

const listMock = vi.fn();

vi.mock('@/lib/api-client', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api-client')>('@/lib/api-client');
  return {
    ...actual,
    api: {
      ...actual.api,
      requests: {
        ...actual.api.requests,
        list: (...args: unknown[]) => listMock(...args),
      },
    },
  };
});

import { useDashboardData } from '@/hooks/useDashboardData';

describe('useDashboardData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deduplica solicitações entre próprias e delegadas e calcula resumo', async () => {
    const shared = buildRequest({
      id: 'req-shared',
      status: 'pending',
      authorId: 'u1',
      assigneeId: 'u1',
    });
    const delegatedOut = buildRequest({
      id: 'req-out',
      status: 'in_progress',
      authorId: 'u1',
      assigneeId: 'u2',
    });
    const assignedToMe = buildRequest({
      id: 'req-in',
      status: 'done',
      authorId: 'u2',
      assigneeId: 'u1',
    });

    listMock.mockImplementation(async (query: ListRequestsQuery) => {
      if (query.assignee === 'me') {
        return { data: [shared, assignedToMe], nextCursor: null };
      }
      return { data: [shared, delegatedOut], nextCursor: null };
    });

    const { result } = renderHook(() => useDashboardData(50));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.assignedRequests).toHaveLength(2);
    expect(result.current.myRequests).toHaveLength(2);
    expect(result.current.summary).toEqual({
      pending: 1,
      inProgress: 1,
      done: 1,
      delegatedByMe: 1,
    });
  });
});
