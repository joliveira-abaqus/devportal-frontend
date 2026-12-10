'use client';

import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import Button from '@/components/ui/Button';
import UserAvatar from '@/components/UserAvatar';
import { logout } from '@/lib/api-client';

const sectionTitles: { prefix: string; title: string }[] = [
  { prefix: '/dashboard/mine', title: 'Minhas solicitações' },
  { prefix: '/dashboard/assigned', title: 'Delegadas para mim' },
  { prefix: '/dashboard', title: 'Dashboard' },
  { prefix: '/requests/new', title: 'Nova solicitação' },
  { prefix: '/requests', title: 'Detalhe da solicitação' },
];

export default function Header() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const section = sectionTitles.find((s) => pathname.startsWith(s.prefix))?.title;

  const handleSignOut = async (): Promise<void> => {
    try {
      await logout();
    } catch (err: unknown) {
      console.error('Erro ao encerrar sessão na API:', err);
    } finally {
      await signOut({ callbackUrl: '/login' });
    }
  };

  return (
    <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6 dark:border-gray-700 dark:bg-gray-800">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <span className="text-gray-500 dark:text-gray-400">Portal de Solicitações</span>
        {section && (
          <>
            <span className="text-gray-300 dark:text-gray-600">/</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">{section}</span>
          </>
        )}
      </nav>

      <div className="flex items-center gap-4">
        {session?.user && (
          <div className="flex items-center gap-2">
            <UserAvatar name={session.user.name || session.user.email} id={session.user.id} size="md" />
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {session.user.name || session.user.email}
              </p>
              {session.user.name && (
                <p className="text-xs text-gray-500 dark:text-gray-400">{session.user.email}</p>
              )}
            </div>
          </div>
        )}

        <Button variant="ghost" size="sm" onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          Sair
        </Button>
      </div>
    </header>
  );
}
