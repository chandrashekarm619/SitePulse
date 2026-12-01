import { Menu, Moon, RefreshCw, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Theme } from '@/hooks/useTheme';
import type { PageId } from '@/types/monitoring';

interface HeaderProps {
  activePage: PageId;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onRefresh: () => void;
  refreshing?: boolean;
}

const PAGE_TITLES: Record<PageId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Instant website availability checks and live uptime overview',
  },
  monitors: {
    title: 'Website Monitor',
    subtitle: 'Manage and check your tracked websites in one place',
  },
  history: {
    title: 'Monitoring History',
    subtitle: 'Audit every website availability check, status code, and latency',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Uptime trends, response latency charts, and check breakdown',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Theme preferences, history cleanup, and system details',
  },
  help: {
    title: 'Help & Documentation',
    subtitle: 'Learn how SitePulse checks availability and interprets status codes',
  },
};

export function Header({
  activePage,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
  onRefresh,
  refreshing,
}: HeaderProps) {
  const meta = PAGE_TITLES[activePage];

  return (
    <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden shrink-0"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-bold tracking-tight sm:text-xl">
              {meta.title}
            </h1>
            <p className="hidden truncate text-xs text-muted-foreground sm:block">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={refreshing}
            className="hidden sm:inline-flex"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
            Sync
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
