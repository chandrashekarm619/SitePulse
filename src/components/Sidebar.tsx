import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  BarChart3,
  Globe,
  HelpCircle,
  History,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PageId } from '@/types/monitoring';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  monitorCount: number;
  backendConnected: boolean;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'monitors', label: 'Website Monitor', icon: Globe },
  { id: 'history', label: 'Monitoring History', icon: History },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'help', label: 'Help', icon: HelpCircle },
];

function SidebarContent({
  activePage,
  onSelectPage,
  onCloseMobile,
  monitorCount,
  backendConnected,
  isMobile = false,
}: Omit<SidebarProps, 'mobileOpen'> & { isMobile?: boolean }) {
  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-2 py-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-lg font-bold tracking-tight">
                SitePulse
              </div>
              <div className="text-[11px] font-medium text-muted-foreground">
                Availability Monitor
              </div>
            </div>
          </div>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="mt-6 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Navigation
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPage(item.id);
                  if (isMobile) onCloseMobile();
                }}
                className={cn(
                  'relative flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'text-accent-foreground'
                    : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId={isMobile ? 'active-nav-mobile' : 'active-nav-desktop'}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-accent"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-4 w-4',
                      isActive ? 'text-primary' : 'text-muted-foreground'
                    )}
                  />
                  {item.label}
                </span>
                {item.id === 'monitors' && (
                  <span className="relative z-10 rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
                    {monitorCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border bg-muted/50 p-3.5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            {backendConnected && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            )}
            <span
              className={cn(
                'relative inline-flex h-2.5 w-2.5 rounded-full',
                backendConnected ? 'bg-emerald-500' : 'bg-rose-500'
              )}
            />
          </span>
          <div className="text-xs font-semibold">
            {backendConnected ? 'Checker API Online' : 'Backend Unreachable'}
          </div>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          {backendConnected
            ? 'Server-side HTTP/HTTPS checks with SSRF protection active.'
            : 'Start the Express server on port 3001 to run live checks.'}
        </p>
      </div>
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r bg-card/85 backdrop-blur-md lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent {...props} />
        </div>
      </aside>

      <AnimatePresence>
        {props.mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={props.onCloseMobile}
              className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              className="fixed inset-y-0 left-0 z-10 w-72 border-r bg-card shadow-soft-lg"
            >
              <SidebarContent {...props} isMobile />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
