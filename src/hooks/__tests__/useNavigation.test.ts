import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const usePathnameMock = vi.fn<() => string>();

vi.mock('next/navigation', () => ({
  usePathname: () => usePathnameMock(),
}));

import { getSectionTitle, isNavPathActive, useNavigation } from '@/hooks/useNavigation';

describe('useNavigation', () => {
  it('resolve título da seção pelo prefixo mais específico', () => {
    expect(getSectionTitle('/dashboard')).toBe('Dashboard');
    expect(getSectionTitle('/dashboard/mine')).toBe('Minhas solicitações');
    expect(getSectionTitle('/dashboard/assigned')).toBe('Delegadas para mim');
    expect(getSectionTitle('/requests/new')).toBe('Nova solicitação');
    expect(getSectionTitle('/requests/abc-123')).toBe('Detalhe da solicitação');
    expect(getSectionTitle('/desconhecida')).toBeUndefined();
  });

  it('detecta rota ativa nos modos exato e por prefixo', () => {
    expect(isNavPathActive('/dashboard', '/dashboard', true)).toBe(true);
    expect(isNavPathActive('/dashboard/mine', '/dashboard', true)).toBe(false);
    expect(isNavPathActive('/dashboard/mine', '/dashboard', false)).toBe(true);
    expect(isNavPathActive('/dashboard-other', '/dashboard', false)).toBe(false);
  });

  it('expõe pathname, título atual e helper isRouteActive no hook', () => {
    usePathnameMock.mockReturnValue('/dashboard/assigned');

    const { result } = renderHook(() => useNavigation());

    expect(result.current.pathname).toBe('/dashboard/assigned');
    expect(result.current.currentSectionTitle).toBe('Delegadas para mim');
    expect(result.current.isRouteActive('/dashboard/assigned', true)).toBe(true);
    expect(result.current.isRouteActive('/dashboard', true)).toBe(false);
    expect(result.current.isRouteActive('/dashboard', false)).toBe(true);
  });
});
