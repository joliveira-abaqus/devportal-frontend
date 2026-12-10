import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api-client';
import { ERROR_CODES } from '@/types';
import { buildUser } from '@/test/fixtures';

const pushMock = vi.fn();
const refreshMock = vi.fn();
const signInMock = vi.fn();
const signOutMock = vi.fn();
const apiLoginMock = vi.fn();
const apiRegisterMock = vi.fn();
const apiLogoutMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

vi.mock('next-auth/react', () => ({
  signIn: (...args: unknown[]) => signInMock(...args),
  signOut: (...args: unknown[]) => signOutMock(...args),
}));

vi.mock('@/lib/api-client', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api-client')>('@/lib/api-client');
  return {
    ...actual,
    api: {
      ...actual.api,
      auth: {
        login: (...args: unknown[]) => apiLoginMock(...args),
        register: (...args: unknown[]) => apiRegisterMock(...args),
        logout: (...args: unknown[]) => apiLogoutMock(...args),
      },
    },
  };
});

import { sanitizeCallbackUrl, useLogin, useLogout, useRegister } from '@/hooks/useAuth';

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('sanitizeCallbackUrl', () => {
    it('aceita caminhos relativos seguros e bloqueia redirecionamento externo', () => {
      expect(sanitizeCallbackUrl('/requests/123')).toBe('/requests/123');
      expect(sanitizeCallbackUrl('/dashboard/mine?tab=1')).toBe('/dashboard/mine?tab=1');
      expect(sanitizeCallbackUrl('https://evil.example.com')).toBe('/dashboard');
      expect(sanitizeCallbackUrl('//evil.example.com')).toBe('/dashboard');
      expect(sanitizeCallbackUrl(null)).toBe('/dashboard');
      expect(sanitizeCallbackUrl(undefined, '/custom')).toBe('/custom');
    });
  });

  describe('useLogin', () => {
    it('autentica na API, cria sessão NextAuth e redireciona para callbackUrl seguro', async () => {
      apiLoginMock.mockResolvedValueOnce(buildUser());
      signInMock.mockResolvedValueOnce({ ok: true, error: null });

      const { result } = renderHook(() => useLogin('/requests/new'));

      let ok = false;
      await act(async () => {
        ok = await result.current.login({
          email: 'dev@devportal.local',
          password: 'DevPortal123!',
        });
      });

      expect(ok).toBe(true);
      expect(result.current.error).toBeNull();
      expect(pushMock).toHaveBeenCalledWith('/requests/new');
      expect(refreshMock).toHaveBeenCalled();
    });

    it('exibe mensagem de credenciais inválidas quando API retorna 401', async () => {
      apiLoginMock.mockRejectedValueOnce(
        new ApiError('Invalid credentials', 401, ERROR_CODES.INVALID_CREDENTIALS),
      );

      const { result } = renderHook(() => useLogin());

      let ok = true;
      await act(async () => {
        ok = await result.current.login({ email: 'dev@devportal.local', password: 'wrong' });
      });

      expect(ok).toBe(false);
      expect(result.current.error).toBe('Email ou senha inválidos');
      expect(signInMock).not.toHaveBeenCalled();
    });
  });

  describe('useRegister', () => {
    it('registra usuário e redireciona para /login?registered=true', async () => {
      apiRegisterMock.mockResolvedValueOnce(buildUser());

      const { result } = renderHook(() => useRegister());

      let ok = false;
      await act(async () => {
        ok = await result.current.register({
          name: 'Novo Dev',
          email: 'novo@devportal.local',
          password: 'DevPortal123!',
        });
      });

      expect(ok).toBe(true);
      expect(pushMock).toHaveBeenCalledWith('/login?registered=true');
    });

    it('exibe erro retornado pela API quando cadastro falha', async () => {
      apiRegisterMock.mockRejectedValueOnce(
        new ApiError('Email já cadastrado', 409, ERROR_CODES.EMAIL_EXISTS),
      );

      const { result } = renderHook(() => useRegister());

      let ok = true;
      await act(async () => {
        ok = await result.current.register({
          name: 'Novo Dev',
          email: 'dev@devportal.local',
          password: 'DevPortal123!',
        });
      });

      expect(ok).toBe(false);
      expect(result.current.error).toBe('Email já cadastrado');
    });
  });

  describe('useLogout', () => {
    it('encerra sessão na API e no NextAuth', async () => {
      apiLogoutMock.mockResolvedValueOnce({ message: 'ok' });
      signOutMock.mockResolvedValueOnce(undefined);

      const { result } = renderHook(() => useLogout());

      await act(async () => {
        await result.current.logout();
      });

      expect(apiLogoutMock).toHaveBeenCalled();
      expect(signOutMock).toHaveBeenCalledWith({ callbackUrl: '/login' });
    });
  });
});
