'use client';

import { useCallback, useMemo } from 'react';
import { usePathname } from 'next/navigation';

export interface NavigationSectionTitle {
  prefix: string;
  title: string;
}

export const SECTION_TITLES: readonly NavigationSectionTitle[] = [
  { prefix: '/dashboard/mine', title: 'Minhas solicitações' },
  { prefix: '/dashboard/assigned', title: 'Delegadas para mim' },
  { prefix: '/dashboard', title: 'Dashboard' },
  { prefix: '/requests/new', title: 'Nova solicitação' },
  { prefix: '/requests', title: 'Detalhe da solicitação' },
];

/** Resolve o título de breadcrumb correspondente ao caminho atual */
export function getSectionTitle(pathname: string): string | undefined {
  return SECTION_TITLES.find((section) => pathname.startsWith(section.prefix))?.title;
}

/** Verifica se um item de navegação está ativo para o pathname informado */
export function isNavPathActive(pathname: string, href: string, exact = false): boolean {
  if (exact) {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export interface UseNavigationReturn {
  pathname: string;
  currentSectionTitle: string | undefined;
  isRouteActive: (href: string, exact?: boolean) => boolean;
}

/** Centraliza estado de navegação ativa e título de seção para Header e Sidebar */
export function useNavigation(): UseNavigationReturn {
  const pathname = usePathname();

  const currentSectionTitle = useMemo(() => getSectionTitle(pathname), [pathname]);

  const isRouteActive = useCallback(
    (href: string, exact = false): boolean => isNavPathActive(pathname, href, exact),
    [pathname],
  );

  return {
    pathname,
    currentSectionTitle,
    isRouteActive,
  };
}
