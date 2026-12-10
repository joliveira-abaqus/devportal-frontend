'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, getApiErrorMessage } from '@/lib/api-client';
import type { UserSummary } from '@/types';

export interface UseUsersReturn {
  users: UserSummary[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/** Lista usuários da organização para seleção de delegação */
export function useUsers(): UseUsersReturn {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      setUsers(await api.users.list());
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Erro ao carregar usuários'));
      console.error('Erro ao buscar usuários:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return { users, isLoading, error, refetch: loadUsers };
}
