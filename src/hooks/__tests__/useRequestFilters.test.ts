import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  applyRequestFilters,
  DEFAULT_REQUEST_FILTERS,
  useRequestFilters,
} from '@/hooks/useRequestFilters';
import { buildRequest } from '@/test/fixtures';

const sampleRequests = [
  buildRequest({ id: '1', status: 'pending', type: 'bug_fix' }),
  buildRequest({ id: '2', status: 'in_progress', type: 'feature' }),
  buildRequest({ id: '3', status: 'done', type: 'migration' }),
  buildRequest({ id: '4', status: 'pending', type: 'feature' }),
];

describe('useRequestFilters', () => {
  it('filtra lista corretamente com applyRequestFilters', () => {
    expect(applyRequestFilters(sampleRequests, DEFAULT_REQUEST_FILTERS)).toHaveLength(4);
    expect(applyRequestFilters(sampleRequests, { status: 'pending', type: '' })).toHaveLength(2);
    expect(applyRequestFilters(sampleRequests, { status: '', type: 'feature' })).toHaveLength(2);
    expect(
      applyRequestFilters(sampleRequests, { status: 'pending', type: 'feature' }).map((r) => r.id),
    ).toEqual(['4']);
  });

  it('atualiza filtros, sinaliza hasActiveFilters e reseta corretamente', () => {
    const { result } = renderHook(() => useRequestFilters(sampleRequests));

    expect(result.current.hasActiveFilters).toBe(false);
    expect(result.current.filteredRequests).toHaveLength(4);

    act(() => {
      result.current.setStatus('pending');
    });
    expect(result.current.hasActiveFilters).toBe(true);
    expect(result.current.filteredRequests.map((r) => r.id)).toEqual(['1', '4']);

    act(() => {
      result.current.setType('bug_fix');
    });
    expect(result.current.filteredRequests.map((r) => r.id)).toEqual(['1']);

    act(() => {
      result.current.resetFilters();
    });
    expect(result.current.hasActiveFilters).toBe(false);
    expect(result.current.filteredRequests).toHaveLength(4);
  });
});
