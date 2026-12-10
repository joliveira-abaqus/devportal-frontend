'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, signOut } from 'next-auth/react';
import { api, getApiErrorMessage, isApiError } from '@/lib/api-client';
import { ERROR_CODES, type LoginInput, type RegisterInput } from '@/types';

/** Garante que callbackUrl seja um caminho relativo seguro dentro da aplicação */
export function sanitizeCallbackUrl(rawUrl: string | null | undefined, fallback = '/dashboard'): string {
  if (!rawUrl) return fallback;
  return rawUrl.startsWith('/') && !rawUrl.startsWith('//') ? rawUrl : fallback;
}

export interface UseLoginReturn {
  login: (input: LoginInput) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

/** Gerencia o fluxo de login (cookie httpOnly da API + sessão NextAuth) */
export function useLogin(callbackUrl = '/dashboard'): UseLoginReturn {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const safeCallbackUrl = sanitizeCallbackUrl(callbackUrl);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  const login = useCallback(
    async (input: LoginInput): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        // Autentica na API pelo cliente HTTP único para definir o cookie httpOnly "token" no navegador
        await api.auth.login(input);

        // Cria a sessão NextAuth para o middleware funcionar
        const result = await signIn('credentials', {
          email: input.email,
          password: input.password,
          redirect: false,
        });

        if (result?.error) {
          setError('Erro ao criar sessão. Tente novamente.');
          return false;
        }

        router.push(safeCallbackUrl);
        router.refresh();
        return true;
      } catch (err: unknown) {
        if (
          isApiError(err) &&
          (err.status === 401 || err.code === ERROR_CODES.INVALID_CREDENTIALS)
        ) {
          setError('Email ou senha inválidos');
        } else {
          setError('Erro ao fazer login. Tente novamente.');
        }
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [router, safeCallbackUrl],
  );

  return { login, isLoading, error, clearError };
}

export interface UseRegisterReturn {
  register: (input: RegisterInput) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

/** Gerencia o cadastro de novos usuários via cliente HTTP único */
export function useRegister(): UseRegisterReturn {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback((): void => {
    setError(null);
  }, []);

  const register = useCallback(
    async (input: RegisterInput): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        await api.auth.register(input);
        router.push('/login?registered=true');
        return true;
      } catch (err: unknown) {
        setError(getApiErrorMessage(err, 'Erro ao criar conta. Tente novamente.'));
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [router],
  );

  return { register, isLoading, error, clearError };
}

export interface UseLogoutReturn {
  logout: () => Promise<void>;
  isLoggingOut: boolean;
}

/** Encerra a sessão na API (cookie httpOnly) e no NextAuth */
export function useLogout(): UseLogoutReturn {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = useCallback(async (): Promise<void> => {
    setIsLoggingOut(true);
    try {
      await api.auth.logout();
    } catch (err: unknown) {
      console.error('Erro ao encerrar sessão na API:', err);
    } finally {
      await signOut({ callbackUrl: '/login' });
      setIsLoggingOut(false);
    }
  }, []);

  return { logout, isLoggingOut };
}
