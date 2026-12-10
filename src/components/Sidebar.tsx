'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Inbox, LayoutDashboard, PlusCircle, Send, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import ThemeToggle from '@/components/ThemeToggle';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  exact?: boolean;
}

const sections: { title: string; items: NavItem[] }[] = [
  {
    title: 'Visão geral',
    items: [{ name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true }],
  },
  {
    title: 'Solicitações',
    items: [
      { name: 'Minhas solicitações', href: '/dashboard/mine', icon: Send },
      { name: 'Delegadas para mim', href: '/dashboard/assigned', icon: Inbox },
      { name: 'Nova solicitação', href: '/requests/new', icon: PlusCircle },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-60 flex-shrink-0 flex-col border-r border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
      <div className="flex h-14 items-center border-b border-gray-200 px-5 dark:border-gray-700">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-brand-700 text-white">
            <Building2 className="h-4 w-4" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-semibold text-gray-900 dark:text-gray-100">DevPortal</span>
            <span className="block text-[11px] text-gray-500 dark:text-gray-400">Central de tickets</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Navegação principal">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
              {section.title}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'group flex items-center gap-2.5 rounded px-2 py-1.5 text-sm transition-colors',
                        isActive
                          ? 'bg-brand-50 font-medium text-brand-800 dark:bg-brand-900/40 dark:text-brand-200'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-gray-100',
                      )}
                    >
                      <item.icon
                        className={cn(
                          'h-4 w-4 flex-shrink-0',
                          isActive
                            ? 'text-brand-700 dark:text-brand-300'
                            : 'text-gray-400 group-hover:text-gray-500 dark:text-gray-500',
                        )}
                      />
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-0.5 border-t border-gray-200 p-3 dark:border-gray-700">
        <ThemeToggle />
        <Link
          href="#"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          <Settings className="h-5 w-5 text-gray-400" />
          Configurações
        </Link>
      </div>
    </aside>
  );
}
