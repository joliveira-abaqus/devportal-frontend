import { cn, getInitials } from '@/lib/utils';

const avatarColors = [
  'bg-slate-600',
  'bg-sky-700',
  'bg-emerald-700',
  'bg-indigo-600',
  'bg-amber-700',
  'bg-rose-700',
  'bg-teal-700',
  'bg-violet-700',
];

/** Cor determinística do avatar a partir de um identificador */
function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return avatarColors[hash % avatarColors.length];
}

interface UserAvatarProps {
  name?: string | null;
  id?: string;
  size?: 'xs' | 'sm' | 'md';
  showName?: boolean;
  className?: string;
}

const sizes = {
  xs: 'h-5 w-5 text-[10px]',
  sm: 'h-6 w-6 text-[11px]',
  md: 'h-8 w-8 text-xs',
};

export default function UserAvatar({ name, id, size = 'sm', showName, className }: UserAvatarProps) {
  const seed = id || name || '?';

  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex flex-shrink-0 items-center justify-center rounded-full font-semibold text-white',
          getAvatarColor(seed),
          sizes[size],
        )}
      >
        {getInitials(name)}
      </span>
      {showName && (
        <span className="truncate text-sm text-gray-700 dark:text-gray-300">{name}</span>
      )}
    </span>
  );
}
