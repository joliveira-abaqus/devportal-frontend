'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchRequests as fetchRequestsApi, getApiErrorMessage } from '@/lib/api-client';
import type { ListRequestsQuery, Request } from '@/types';

type UseRequestsOptions = ListRequestsQuery;

interface UseRequestsReturn {
  requests: Request[];
  nextCursor: string | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useRequests(options: UseRequestsOptions = {}): UseRequestsReturn {
  const [requests, setRequests] = useState<Request[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchRequestsApi({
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
