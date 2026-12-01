import { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Globe,
  Moon,
  Server,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import type { Theme } from '@/hooks/useTheme';
import type { HealthStatus, Monitor, PageId } from '@/types/monitoring';

interface SettingsPageProps {
  theme: Theme;
  onToggleTheme: () => void;
  historyCount: number;
  monitors: Monitor[];
  health: HealthStatus | null;
  backendConnected: boolean;
  onClearHistory: () => Promise<void>;
  onRemoveMonitor: (id: string, name?: string) => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export function SettingsPage({
  theme,
  onToggleTheme,
  historyCount,
  monitors,
  health,
  backendConnected,
  onClearHistory,
  onRemoveMonitor,
  onNavigate,
}: SettingsPageProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);

  const handleClear = async () => {
    setClearing(true);
    try {
      await onClearHistory();
      setConfirmClear(false);
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>
              Customize the SitePulse dashboard theme. Preference is saved locally.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  {theme === 'dark' ? (
                    <Moon className="h-5 w-5" />
                  ) : (
                    <Sun className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold">Dark Mode</div>
                  <div className="text-xs text-muted-foreground">
                    Currently using {theme === 'dark' ? 'Dark' : 'Light'} theme
                  </div>
                </div>
              </div>
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={onToggleTheme}
                aria-label="Toggle dark mode"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
            <CardDescription>
              Manage stored monitoring history logs on the backend.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-muted/30 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/12 text-rose-600 dark:text-rose-400">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">
                    Monitoring History ({historyCount} records)
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Clear all recorded check entries from storage.
                  </div>
                </div>
              </div>

              {!confirmClear ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={historyCount === 0}
                  onClick={() => setConfirmClear(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Clear History
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={clearing}
                    onClick={() => setConfirmClear(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={clearing}
                    onClick={handleClear}
                  >
                    {clearing ? 'Clearing...' : 'Confirm Clear'}
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Manage Monitored Websites</CardTitle>
            <CardDescription>
              Quickly review or remove websites from your watchlist.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('monitors')}
          >
            <Globe className="h-4 w-4" />
            Open Monitor Page
          </Button>
        </CardHeader>
        <CardContent>
          {monitors.length === 0 ? (
            <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              No monitored websites configured.
            </div>
          ) : (
            <div className="divide-y">
              {monitors.map((monitor) => (
                <div
                  key={monitor.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{monitor.name}</span>
                      <StatusBadge status={monitor.status} />
                    </div>
                    <div className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                      {monitor.url}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => onRemoveMonitor(monitor.id, monitor.name)}
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Application Information</CardTitle>
          <CardDescription>
            Runtime diagnostics and backend security posture.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-muted/30 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Server className="h-3.5 w-3.5" />
                Backend API Status
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Badge variant={backendConnected ? 'success' : 'destructive'}>
                  {backendConnected ? 'Connected' : 'Offline'}
                </Badge>
                {health && (
                  <span className="text-xs text-muted-foreground">
                    v{health.version}
                  </span>
                )}
              </div>
            </div>

            <div className="rounded-xl border bg-muted/30 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" />
                SSRF Protection
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                Private &amp; Local IPs Blocked
              </div>
            </div>

            <div className="rounded-xl border bg-muted/30 p-4">
              <div className="text-xs font-medium text-muted-foreground">
                Application Stack
              </div>
              <div className="mt-2 text-sm font-semibold">
                SitePulse v1.0.0
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                React, TypeScript, Tailwind, Express.js
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
