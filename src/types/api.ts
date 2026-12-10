import type { ApiErrorResponse } from './errors';

export interface ApiSuccessResponse<T> {
  data: T;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

/** Resultado paginado baseado em cursor retornado pela API */
export interface PaginatedResult<T> {
  data: T[];
  nextCursor: string | null;
}

/** Alias de compatibilidade para PaginatedResult */
export type PaginatedResponse<T> = PaginatedResult<T>;

export interface PaginationQuery {
  cursor?: string;
  limit?: number;
}
