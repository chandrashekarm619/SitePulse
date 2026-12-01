import { cn } from '@/lib/utils';
import type { WebsiteStatus } from '@/types/monitoring';

interface StatusBadgeProps {
  status: WebsiteStatus;
  size?: 'sm' | 'md';
  className?: string;
}

export function StatusBadge({
  status,
  size = 'sm',
  className,
}: StatusBadgeProps) {
  if (status === 'UP') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/12 font-semibold text-emerald-700 dark:text-emerald-300',
          size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm',
          className
        )}
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        UP
      </span>
    );
  }

  if (status === 'DOWN') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-2 rounded-full border border-rose-500/25 bg-rose-500/12 font-semibold text-rose-700 dark:text-rose-300',
          size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm',
          className
        )}
      >
        <span className="inline-flex h-2 w-2 rounded-full bg-rose-500" />
        DOWN
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-border bg-muted font-medium text-muted-foreground',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm',
        className
      )}
    >
      <span className="inline-flex h-2 w-2 rounded-full bg-muted-foreground/60" />
      PENDING
    </span>
  );
}
