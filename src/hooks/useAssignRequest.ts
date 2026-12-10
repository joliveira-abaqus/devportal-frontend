'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, getApiErrorMessage } from '@/lib/api-client';
import type { RequestDTO } from '@/types';

export interface UseAssignRequestOptions {
  request: RequestDTO | null;
  currentUserId?: string;
  onAssigned?: () => Promise<void> | void;
}

export interface UseAssignRequestReturn {
  selectedAssignee: string;
  setSelectedAssignee: (assigneeId: string) => void;
  canDelegate: boolean;
  hasChanges: boolean;
  isAssigning: boolean;
  error: string | null;
  successMessage: string | null;
  assign: () => Promise<boolean>;
  clearFeedback: () => void;
}

/** Gerencia seleção, permissão e chamada de delegação de uma solicitação */
export function useAssignRequest({
  request,
  currentUserId,
  onAssigned,
}: UseAssignRequestOptions): UseAssignRequestReturn {
  const [selectedAssignee, setSelectedAssigneeState] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setSelectedAssigneeState(request?.assigneeId ?? '');
  }, [request?.assigneeId]);

  const setSelectedAssignee = useCallback((assigneeId: string): void => {
    setSelectedAssigneeState(assigneeId);
    setSuccessMessage(null);
    setError(null);
  }, []);

  const clearFeedback = useCallback((): void => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  const canDelegate =
    Boolean(request) &&
    Boolean(currentUserId) &&
    (request?.authorId === currentUserId || request?.assigneeId === currentUserId);

  const hasChanges = Boolean(request) && selectedAssignee !== (request?.assigneeId ?? '');

  const assign = useCallback(async (): Promise<boolean> => {
    if (!request) return false;

    setIsAssigning(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const updated = await api.requests.assign(request.id, selectedAssignee || null);
      setSuccessMessage(
        updated.assignee
          ? `Solicitação delegada para ${updated.assignee.name}.`
          : 'Delegação removida.',
      );
      if (onAssigned) {
        await onAssigned();
      }
      return true;
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Erro ao delegar solicitação. Tente novamente.'));
      console.error('Erro ao delegar request:', err);
      return false;
    } finally {
      setIsAssigning(false);
    }
  }, [request, selectedAssignee, onAssigned]);

  return {
    selectedAssignee,
    setSelectedAssignee,
    canDelegate,
    hasChanges,
    isAssigning,
    error,
    successMessage,
    assign,
    clearFeedback,
  };
}
