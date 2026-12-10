'use client';

import { useCallback, useMemo } from 'react';
import { useRequests } from '@/hooks/useRequests';
import type { RequestDTO } from '@/types';

export interface DashboardSummary {
  pending: number;
  inProgress: number;
  done: number;
  delegatedByMe: number;
}

export interface UseDashboardDataReturn {
  assignedRequests: RequestDTO[];
  myRequests: RequestDTO[];
  summary: DashboardSummary;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/** Agrega solicitações delegadas, solicitações próprias e indicadores do dashboard */
export function useDashboardData(limit = 100): UseDashboardDataReturn {
  const assigned = useRequests({ assignee: 'me', limit });
  const mine = useRequests({ author: 'me', limit });

  const summary = useMemo<DashboardSummary>(() => {
    const byId = new Map<string, RequestDTO>();
    [...mine.requests, ...assigned.requests].forEach((request) => {
      byId.set(request.id, request);
    });
    const all = Array.from(byId.values());

    return {
      pending: all.filter((request) => request.status === 'pending').length,
      inProgress: all.filter(
        (request) => request.status === 'in_progress' || request.status === 'review',
      ).length,
      done: all.filter((request) => request.status === 'done').length,
      delegatedByMe: mine.requests.filter(
        (request) => Boolean(request.assigneeId) && request.assigneeId !== request.authorId,
      ).length,
    };
  }, [mine.requests, assigned.requests]);

  const refetch = useCallback(async (): Promise<void> => {
    await Promise.all([assigned.refetch(), mine.refetch()]);
  }, [assigned, mine]);

  return {
    assignedRequests: assigned.requests,
    myRequests: mine.requests,
    summary,
    isLoading: assigned.isLoading || mine.isLoading,
    error: assigned.error || mine.error,
    refetch,
  };
}
