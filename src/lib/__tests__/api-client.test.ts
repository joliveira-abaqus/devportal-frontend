import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ERROR_CODES } from '@/types';
import { buildRequest, buildUser } from '@/test/fixtures';

const { mockAxiosInstance, getResponseErrorHandler } = vi.hoisted(() => {
  let errorHandler: ((error: unknown) => Promise<never>) | undefined;
  const instance = {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      response: {
        use: vi.fn((_onFulfilled: unknown, onRejected: (error: unknown) => Promise<never>) => {
          errorHandler = onRejected;
          return 0;
        }),
      },
    },
  };
  return {
    mockAxiosInstance: instance,
    getResponseErrorHandler: () => errorHandler,
  };
});

vi.mock('axios', () => {
  const isAxiosError = (value: unknown): value is AxiosError =>
    typeof value === 'object' &&
    value !== null &&
    'isAxiosError' in value &&
    (value as { isAxiosError?: unknown }).isAxiosError === true;

  return {
    default: {
      create: vi.fn(() => mockAxiosInstance),
      isAxiosError,
    },
  };
});

import {
  ApiError,
  api,
  assignRequest,
  createRequest,
  fetchRequests,
  getApiBaseUrl,
  getApiErrorMessage,
  getServerApiBaseUrl,
  httpClient,
  isApiError,
} from '@/lib/api-client';

function createAxiosError(
  status: number | undefined,
  data: unknown,
  url?: string,
  message = 'Request failed',
): AxiosError {
  const config = { url } as InternalAxiosRequestConfig;
  const response =
    status !== undefined
      ? ({
          status,
          statusText: '',
          headers: {},
          config,
          data,
        } as AxiosResponse)
      : undefined;

  return {
    name: 'AxiosError',
    message,
    isAxiosError: true,
    config,
    response,
    toJSON: () => ({}),
  };
}

describe('api-client', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  describe('URL helpers', () => {
    it('retorna URL padrão quando NEXT_PUBLIC_API_URL não está definida', () => {
      delete process.env.NEXT_PUBLIC_API_URL;
      expect(getApiBaseUrl()).toBe('http://localhost:3001');
    });

    it('retorna NEXT_PUBLIC_API_URL quando configurada', () => {
      process.env.NEXT_PUBLIC_API_URL = '/backend';
      expect(getApiBaseUrl()).toBe('/backend');
    });

    it('prioriza BACKEND_URL em getServerApiBaseUrl', () => {
      process.env.BACKEND_URL = 'http://api-internal:3001';
      process.env.NEXT_PUBLIC_API_URL = 'http://public-api:3001';
      expect(getServerApiBaseUrl()).toBe('http://api-internal:3001');
    });

    it('usa NEXT_PUBLIC_API_URL absoluta como fallback em getServerApiBaseUrl', () => {
      delete process.env.BACKEND_URL;
      process.env.NEXT_PUBLIC_API_URL = 'https://api.devportal.local';
      expect(getServerApiBaseUrl()).toBe('https://api.devportal.local');
    });

    it('ignora NEXT_PUBLIC_API_URL relativa em getServerApiBaseUrl e usa default', () => {
      delete process.env.BACKEND_URL;
      process.env.NEXT_PUBLIC_API_URL = '/backend';
      expect(getServerApiBaseUrl()).toBe('http://localhost:3001');
    });
  });

  describe('ApiError e utilitários de erro', () => {
    it('identifica instâncias de ApiError corretamente', () => {
      const apiErr = new ApiError('Não autorizado', 401, ERROR_CODES.UNAUTHORIZED);
      expect(isApiError(apiErr)).toBe(true);
      expect(isApiError(new Error('comum'))).toBe(false);
      expect(isApiError('texto')).toBe(false);
    });

    it('extrai mensagem de ApiError ou retorna fallback', () => {
      const apiErr = new ApiError('Credenciais inválidas', 401, ERROR_CODES.INVALID_CREDENTIALS);
      expect(getApiErrorMessage(apiErr, 'Fallback')).toBe('Credenciais inválidas');
      expect(getApiErrorMessage(new Error('Erro genérico'), 'Fallback')).toBe('Fallback');
      expect(getApiErrorMessage(null, 'Fallback')).toBe('Fallback');
    });
  });

  describe('httpClient e facade api', () => {
    it('faz unwrap de envelope { data } no get', async () => {
      const user = buildUser();
      mockAxiosInstance.get.mockResolvedValueOnce({ data: { data: [user] } });

      const result = await api.users.list();

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/users', undefined);
      expect(result).toEqual([user]);
    });

    it('retorna payload paginado no getPaginated e monta query string em fetchRequests', async () => {
      const req = buildRequest();
      mockAxiosInstance.get.mockResolvedValueOnce({
        data: { data: [req], nextCursor: 'cursor-2' },
      });

      const result = await fetchRequests({
        author: 'me',
        status: 'pending',
        type: 'bug_fix',
        limit: 20,
        cursor: 'cursor-1',
      });

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(
        '/requests?cursor=cursor-1&limit=20&author=me&status=pending&type=bug_fix',
        undefined,
      );
      expect(result).toEqual({ data: [req], nextCursor: 'cursor-2' });
    });

    it('normaliza resposta em array puro no getPaginated', async () => {
      const req = buildRequest();
      mockAxiosInstance.get.mockResolvedValueOnce({ data: [req] });

      const result = await httpClient.getPaginated('/requests');
      expect(result).toEqual({ data: [req], nextCursor: null });
    });

    it('envia payload correto em createRequest e assignRequest', async () => {
      const created = buildRequest({ id: 'req-99', assigneeId: 'user-2' });
      mockAxiosInstance.post.mockResolvedValueOnce({ data: { data: created } });
      mockAxiosInstance.patch.mockResolvedValueOnce({ data: { data: created } });

      const resCreate = await createRequest({
        title: created.title,
        description: created.description,
        type: 'bug_fix',
      });
      expect(resCreate).toEqual(created);
      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        '/requests',
        { title: created.title, description: created.description, type: 'bug_fix' },
        undefined,
      );

      const resAssign = await assignRequest('req-99', 'user-2');
      expect(resAssign).toEqual(created);
      expect(mockAxiosInstance.patch).toHaveBeenCalledWith(
        '/requests/req-99/assign',
        { assigneeId: 'user-2' },
        undefined,
      );
    });
  });

  describe('interceptor de resposta', () => {
    it('normaliza erro estruturado da API preservando código e detalhes', async () => {
      const responseErrorHandler = getResponseErrorHandler();
      expect(responseErrorHandler).toBeDefined();
      const axiosErr = createAxiosError(
        400,
        {
          error: {
            message: 'Dados inválidos',
            code: ERROR_CODES.VALIDATION_ERROR,
            details: [{ path: ['title'], message: 'Obrigatório' }],
          },
        },
        '/requests',
      );

      await expect(responseErrorHandler?.(axiosErr)).rejects.toMatchObject({
        name: 'ApiError',
        message: 'Dados inválidos',
        status: 400,
        code: ERROR_CODES.VALIDATION_ERROR,
        details: [{ path: ['title'], message: 'Obrigatório' }],
      });
    });

    it('normaliza erro de rede sem resposta HTTP', async () => {
      const responseErrorHandler = getResponseErrorHandler();
      const networkErr = createAxiosError(undefined, undefined, '/requests', 'Network Error');

      await expect(responseErrorHandler?.(networkErr)).rejects.toMatchObject({
        name: 'ApiError',
        status: 0,
        code: ERROR_CODES.INTERNAL_ERROR,
      });
    });

    it('não redireciona em 401 vindo de endpoint de autenticação', async () => {
      const responseErrorHandler = getResponseErrorHandler();
      const authErr = createAxiosError(
        401,
        { error: { message: 'Credenciais inválidas', code: ERROR_CODES.INVALID_CREDENTIALS } },
        '/auth/login',
      );

      await expect(responseErrorHandler?.(authErr)).rejects.toBeInstanceOf(ApiError);
    });
  });
});
