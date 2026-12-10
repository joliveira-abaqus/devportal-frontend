'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, getApiErrorMessage } from '@/lib/api-client';
import type { ListRequestsQuery, RequestDTO } from '@/types';

export type UseRequestsOptions = ListRequestsQuery;

export interface UseRequestsReturn {
  requests: RequestDTO[];
  nextCursor: string | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/** Lista solicitações da API com filtros opcionais e paginação por cursor */
export function useRequests(options: UseRequestsOptions = {}): UseRequestsReturn {
  const [requests, setRequests] = useState<RequestDTO[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await api.requests.list({
        status: options.status,
        type: options.type,
        assignee: options.assignee,
        author: options.author,
        cursor: options.cursor,
        limit: options.limit,
      });
      setRequests(result.data);
      setNextCursor(result.nextCursor);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Erro ao carregar solicitações'));
      console.error('Erro ao buscar requests:', err);
    } finally {
      setIsLoading(false);
    }
  }, [
    options.status,
    options.type,
    options.assignee,
    options.author,
    options.cursor,
    options.limit,
  ]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return { requests, nextCursor, isLoading, error, refetch: fetchRequests };
}
