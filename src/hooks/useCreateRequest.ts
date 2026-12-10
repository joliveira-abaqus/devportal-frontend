'use client';

import { useCallback, useState } from 'react';
import { api, getApiErrorMessage } from '@/lib/api-client';
import type { CreateRequestInput, RequestDTO } from '@/types';

export interface UseCreateRequestReturn {
  createRequest: (input: CreateRequestInput) => Promise<RequestDTO | null>;
  isSubmitting: boolean;
  error: string | null;
  clearError: () => void;
}

/** Hook de mutação para criação de novas solicitações */
export function useCreateRequest(): UseCreateRequestReturn {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  const createRequest = useCallback(async (input: CreateRequestInput): Promise<RequestDTO | null> => {
    setIsSubmitting(true);
    setError(null);

    try {
      return await api.requests.create(input);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Erro ao criar solicitação. Tente novamente.'));
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return { createRequest, isSubmitting, error, clearError };
}
