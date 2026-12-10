'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, getApiErrorMessage } from '@/lib/api-client';
import type { RequestWithEventsDTO } from '@/types';

export interface UseRequestReturn {
  request: RequestWithEventsDTO | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/** Busca uma solicitação específica por ID com sua timeline de eventos */
export function useRequest(id: string): UseRequestReturn {
  const [request, setRequest] = useState<RequestWithEventsDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequest = useCallback(async (): Promise<void> => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const data = await api.requests.getById(id);
      setRequest(data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Erro ao carregar solicitação'));
      console.error('Erro ao buscar request:', err);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRequest();
  }, [fetchRequest]);

  return { request, isLoading, error, refetch: fetchRequest };
}
