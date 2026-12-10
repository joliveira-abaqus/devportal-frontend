'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchUsers } from '@/lib/api-client';
import type { UserSummary } from '@/types';

interface UseUsersReturn {
  users: UserSummary[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useUsers(): UseUsersReturn {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      setUsers(await fetchUsers());
    } catch (err) {
      setError('Erro ao carregar usuários');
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
