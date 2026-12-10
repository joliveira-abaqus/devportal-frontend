'use client';

import { useCallback, useMemo, useState } from 'react';
import type { RequestDTO, RequestStatus, RequestType } from '@/types';

export interface RequestFilterValues {
  status: RequestStatus | '';
  type: RequestType | '';
}

export const DEFAULT_REQUEST_FILTERS: RequestFilterValues = {
  status: '',
  type: '',
};

/** Filtra uma lista de solicitações por status e tipo */
export function applyRequestFilters(
  requests: RequestDTO[],
  filters: RequestFilterValues,
): RequestDTO[] {
  return requests.filter(
    (request) =>
      (!filters.status || request.status === filters.status) &&
      (!filters.type || request.type === filters.type),
  );
}

export interface UseRequestFiltersReturn {
  filters: RequestFilterValues;
  setFilters: (filters: RequestFilterValues) => void;
  setStatus: (status: RequestStatus | '') => void;
  setType: (type: RequestType | '') => void;
  resetFilters: () => void;
  hasActiveFilters: boolean;
  filteredRequests: RequestDTO[];
}

/** Gerencia estado e aplicação de filtros de solicitações */
export function useRequestFilters(
  requests: RequestDTO[],
  initialFilters?: Partial<RequestFilterValues>,
): UseRequestFiltersReturn {
  const [filters, setFilters] = useState<RequestFilterValues>({
    ...DEFAULT_REQUEST_FILTERS,
    ...initialFilters,
  });

  const setStatus = useCallback((status: RequestStatus | ''): void => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const setType = useCallback((type: RequestType | ''): void => {
    setFilters((prev) => ({ ...prev, type }));
  }, []);

  const resetFilters = useCallback((): void => {
    setFilters(DEFAULT_REQUEST_FILTERS);
  }, []);

  const hasActiveFilters = Boolean(filters.status || filters.type);

  const filteredRequests = useMemo(
    () => applyRequestFilters(requests, filters),
    [requests, filters],
  );

  return {
    filters,
    setFilters,
    setStatus,
    setType,
    resetFilters,
    hasActiveFilters,
    filteredRequests,
  };
}
