import axios, { type AxiosRequestConfig } from 'axios';
import {
  ERROR_CODES,
  isApiErrorResponse,
  type ApiSuccessResponse,
  type CreateRequestInput,
  type ErrorCode,
  type HealthStatus,
  type ListRequestsQuery,
  type LoginInput,
  type LogoutResponse,
  type PaginatedResult,
  type PublicUser,
  type RegisterInput,
  type RequestDTO,
  type RequestWithEventsDTO,
  type UpdateRequestInput,
  type ValidationIssue,
} from '@/types';

const DEFAULT_API_URL = 'http://localhost:3001';
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/logout'] as const;
const AUTH_PAGES = ['/login', '/register'] as const;

/** Retorna a URL base da API para chamadas no navegador (suporta proxy same-origin como `/backend`) */
export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;
}

/** Retorna a URL absoluta da API para chamadas server-side (ex.: NextAuth authorize) */
export function getServerApiBaseUrl(): string {
  if (process.env.BACKEND_URL) {
    return process.env.BACKEND_URL;
  }

  const publicUrl = process.env.NEXT_PUBLIC_API_URL;
  if (publicUrl && /^https?:\/\//i.test(publicUrl)) {
    return publicUrl;
  }

  return DEFAULT_API_URL;
}

/** Erro padronizado lançado pelo cliente HTTP, alinhado ao contrato `{ error: { message, code, details? } }` da API */
export class ApiError extends Error {
  public readonly status: number;
  public readonly code: ErrorCode | string;
  public readonly details?: ValidationIssue[];

  constructor(
    message: string,
    status: number,
    code: ErrorCode | string = ERROR_CODES.INTERNAL_ERROR,
    details?: ValidationIssue[],
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isApiError(error) && error.message) {
    return error.message;
  }
  return fallback;
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return AUTH_ENDPOINTS.some((endpoint) => url.startsWith(endpoint));
}

function shouldRedirectOnUnauthorized(requestUrl?: string): boolean {
  if (typeof window === 'undefined') return false;
  if (isAuthEndpoint(requestUrl)) return false;

  const { pathname } = window.location;
  return !AUTH_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`));
}

function normalizeError(error: unknown): ApiError {
  if (isApiError(error)) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const responseData: unknown = error.response?.data;

    if (isApiErrorResponse(responseData)) {
      return new ApiError(
        responseData.error.message,
        status,
        responseData.error.code,
        responseData.error.details,
      );
    }

    if (!error.response) {
      return new ApiError(
        'Não foi possível conectar ao servidor. Verifique sua conexão.',
        0,
        ERROR_CODES.INTERNAL_ERROR,
      );
    }

    return new ApiError(
      error.message || 'Erro inesperado ao comunicar com a API.',
      status,
      ERROR_CODES.INTERNAL_ERROR,
    );
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 0, ERROR_CODES.INTERNAL_ERROR);
  }

  return new ApiError('Erro inesperado.', 0, ERROR_CODES.INTERNAL_ERROR);
}

function unwrapData<T>(payload: ApiSuccessResponse<T> | T): T {
  if (typeof payload === 'object' && payload !== null && 'data' in payload) {
    return (payload as ApiSuccessResponse<T>).data;
  }
  return payload as T;
}

function unwrapPaginated<T>(payload: PaginatedResult<T> | T[]): PaginatedResult<T> {
  if (Array.isArray(payload)) {
    return { data: payload, nextCursor: null };
  }
  return {
    data: Array.isArray(payload.data) ? payload.data : [],
    nextCursor: typeof payload.nextCursor === 'string' ? payload.nextCursor : null,
  };
}

const axiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const normalized = normalizeError(error);
    const requestUrl = axios.isAxiosError(error) ? error.config?.url : undefined;

    if (normalized.status === 401 && shouldRedirectOnUnauthorized(requestUrl)) {
      const currentPath = window.location.pathname + window.location.search;
      const loginUrl = new URL('/login', window.location.origin);
      if (currentPath && currentPath.startsWith('/') && !currentPath.startsWith('//')) {
        loginUrl.searchParams.set('callbackUrl', currentPath);
      }
      window.location.href = loginUrl.toString();
    }

    return Promise.reject(normalized);
  },
);

/** Cliente HTTP único com unwrap automático de `{ data: T }` e paginação cursor-based */
export const httpClient = {
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.get<ApiSuccessResponse<T> | T>(url, config);
    return unwrapData(response.data);
  },

  async getPaginated<T>(url: string, config?: AxiosRequestConfig): Promise<PaginatedResult<T>> {
    const response = await axiosInstance.get<PaginatedResult<T> | T[]>(url, config);
    return unwrapPaginated(response.data);
  },

  async post<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.post<ApiSuccessResponse<T> | T>(url, body, config);
    return unwrapData(response.data);
  },

  async patch<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.patch<ApiSuccessResponse<T> | T>(url, body, config);
    return unwrapData(response.data);
  },

  async put<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.put<ApiSuccessResponse<T> | T>(url, body, config);
    return unwrapData(response.data);
  },

  async delete<T = void>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.delete<ApiSuccessResponse<T> | T>(url, config);
    return unwrapData(response.data);
  },
};

/** Autentica usuário na API e define o cookie httpOnly `token` no navegador */
export async function login(input: LoginInput): Promise<PublicUser> {
  return httpClient.post<PublicUser, LoginInput>('/auth/login', input);
}

/** Registra novo usuário na API */
export async function register(input: RegisterInput): Promise<PublicUser> {
  return httpClient.post<PublicUser, RegisterInput>('/auth/register', input);
}

/** Limpa o cookie httpOnly `token` na API */
export async function logout(): Promise<LogoutResponse> {
  return httpClient.post<LogoutResponse>('/auth/logout');
}

/** Lista os usuários da organização (usado no dropdown de delegação) */
export async function fetchUsers(): Promise<PublicUser[]> {
  return httpClient.get<PublicUser[]>('/users');
}

/** Lista solicitações com filtros opcionais e paginação cursor-based */
export async function fetchRequests(
  query: ListRequestsQuery = {},
): Promise<PaginatedResult<RequestDTO>> {
  const params = new URLSearchParams();
  if (query.cursor) params.set('cursor', query.cursor);
  if (query.limit !== undefined) params.set('limit', String(query.limit));
  if (query.author) params.set('author', query.author);
  if (query.assignee) params.set('assignee', query.assignee);
  if (query.status) params.set('status', query.status);
  if (query.type) params.set('type', query.type);

  const search = params.toString();
  const url = search ? `/requests?${search}` : '/requests';
  return httpClient.getPaginated<RequestDTO>(url);
}

/** Busca uma solicitação por ID incluindo sua timeline de eventos */
export async function fetchRequestById(id: string): Promise<RequestWithEventsDTO> {
  return httpClient.get<RequestWithEventsDTO>(`/requests/${id}`);
}

/** Cria uma nova solicitação */
export async function createRequest(input: CreateRequestInput): Promise<RequestDTO> {
  return httpClient.post<RequestDTO, CreateRequestInput>('/requests', input);
}

/** Atualiza status e/ou URL do PR de uma solicitação */
export async function updateRequest(id: string, input: UpdateRequestInput): Promise<RequestDTO> {
  return httpClient.patch<RequestDTO, UpdateRequestInput>(`/requests/${id}`, input);
}

/** Delega (ou remove a delegação, com `null`) uma solicitação */
export async function assignRequest(id: string, assigneeId: string | null): Promise<RequestDTO> {
  return httpClient.patch<RequestDTO, { assigneeId: string | null }>(`/requests/${id}/assign`, {
    assigneeId,
  });
}

/** Consulta o status de saúde da API, banco de dados e Redis */
export async function fetchHealth(): Promise<HealthStatus> {
  return httpClient.get<HealthStatus>('/health');
}

/** Facade agrupada por domínio para consumo ergonômico pelos hooks e páginas */
export const api = {
  auth: {
    login,
    register,
    logout,
  },
  users: {
    list: fetchUsers,
  },
  requests: {
    list: fetchRequests,
    getById: fetchRequestById,
    create: createRequest,
    update: updateRequest,
    assign: assignRequest,
  },
  health: {
    check: fetchHealth,
  },
} as const;

export default httpClient;
