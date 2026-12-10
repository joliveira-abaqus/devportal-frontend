'use client';

import { useSession } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import Button from '@/components/ui/Button';
import UserAvatar from '@/components/UserAvatar';
import { useLogout } from '@/hooks/useAuth';
import { useNavigation } from '@/hooks/useNavigation';

export default function Header(): React.ReactElement {
  const { data: session } = useSession();
  const { currentSectionTitle } = useNavigation();
  const { logout, isLoggingOut } = useLogout();

  return (
    <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6 dark:border-gray-700 dark:bg-gray-800">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <span className="text-gray-500 dark:text-gray-400">Portal de Solicitações</span>
        {currentSectionTitle && (
          <>
            <span className="text-gray-300 dark:text-gray-600">/</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {currentSectionTitle}
            </span>
          </>
        )}
      </nav>

      <div className="flex items-center gap-4">
        {session?.user && (
          <div className="flex items-center gap-2">
            <UserAvatar
              name={session.user.name || session.user.email}
              id={session.user.id}
              size="md"
            />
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

        <Button variant="ghost" size="sm" onClick={logout} disabled={isLoggingOut}>
          <LogOut className="mr-2 h-4 w-4" />
          Sair
        </Button>
      </div>
    </header>
  );
}
