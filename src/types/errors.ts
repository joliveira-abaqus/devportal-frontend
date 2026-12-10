export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  EMAIL_EXISTS: 'EMAIL_EXISTS',
  INVALID_STATUS: 'INVALID_STATUS',
  INVALID_TRANSITION: 'INVALID_TRANSITION',
  INVALID_ASSIGNEE: 'INVALID_ASSIGNEE',
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export interface ValidationIssue {
  field: string;
  message: string;
}

export interface ApiErrorBody {
  message: string;
  code: ErrorCode | string;
  details?: ValidationIssue[];
}

export interface ApiErrorResponse {
  error: ApiErrorBody;
}

/** Type guard para validar se um payload desconhecido segue o contrato de erro da API */
export function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  if (typeof value !== 'object' || value === null || !('error' in value)) {
    return false;
  }

  const err = (value as { error: unknown }).error;
  if (typeof err !== 'object' || err === null) {
    return false;
  }

  const record = err as Record<string, unknown>;
  return typeof record.message === 'string' && typeof record.code === 'string';
}
