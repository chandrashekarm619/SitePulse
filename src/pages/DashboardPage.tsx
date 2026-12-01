import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { WebsiteCheckerCard } from '@/components/WebsiteCheckerCard';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatRelativeTime, formatShortTime } from '@/lib/utils';
import type {
  CheckResult,
  HistoryEntry,
  Monitor,
  PageId,
} from '@/types/monitoring';

interface DashboardPageProps {
  stats: {
    totalMonitored: number;
    onlineCount: number;
    offlineCount: number;
    averageResponseTimeMs: number;
  };
  monitors: Monitor[];
  history: HistoryEntry[];
  checkingUrl: boolean;
  latestCheck: CheckResult | null;
  checkingMonitorIds: Set<string>;
  batchChecking: boolean;
  onCheckWebsite: (url: string) => Promise<CheckResult>;
  onAddMonitor: (input: { name?: string; url: string }) => Promise<Monitor>;
  onRecheckMonitor: (id: string) => Promise<void>;
  onRecheckAll: () => Promise<void>;
  onNavigate: (page: PageId) => void;
}

export function DashboardPage({
  stats,
  monitors,
  history,
  checkingUrl,
  latestCheck,
  checkingMonitorIds,
  batchChecking,
  onCheckWebsite,
  onAddMonitor,
  onRecheckMonitor,
  onRecheckAll,
  onNavigate,
}: DashboardPageProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Websites Monitored"
          value={stats.totalMonitored}
          subtitle="Active endpoints in watchlist"
          icon={Globe}
          tone="slate"
          delay={0}
        />
        <StatCard
          title="Websites Online"
          value={stats.onlineCount}
          subtitle="Reachable HTTP/HTTPS targets"
          icon={CheckCircle2}
          tone="emerald"
          delay={0.05}
        />
        <StatCard
          title="Websites Offline"
          value={stats.offlineCount}
          subtitle="Unreachable or timed-out sites"
          icon={WifiOff}
          tone="rose"
          delay={0.1}
        />
        <StatCard
          title="Average Response Time"
          value={stats.averageResponseTimeMs}
          suffix="ms"
          subtitle="Mean latency across UP checks"
          icon={Activity}
          tone="green"
          delay={0.15}
        />
      </div>

      <WebsiteCheckerCard
        loading={checkingUrl}
        latestResult={latestCheck}
        monitors={monitors}
        onCheck={onCheckWebsite}
        onAddMonitor={onAddMonitor}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <div>
              <CardTitle>Monitored Websites</CardTitle>
              <CardDescription>
                Quick status snapshot of your tracked sites.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {monitors.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRecheckAll}
                  disabled={batchChecking}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${batchChecking ? 'animate-spin' : ''}`}
                  />
                  Check All
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onNavigate('monitors')}
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {monitors.length === 0 ? (
              <EmptyState
                icon={Globe}
                title="No monitored websites yet"
                description="Check a website above or add one from the Website Monitor page."
                action={
                  <Button size="sm" onClick={() => onNavigate('monitors')}>
                    Go to Website Monitor
                  </Button>
                }
              />
            ) : (
              <div className="divide-y">
                {monitors.slice(0, 5).map((monitor) => {
                  const isChecking =
                    batchChecking || checkingMonitorIds.has(monitor.id);
                  return (
                    <div
                      key={monitor.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-medium text-sm">
                            {monitor.name}
                          </span>
                          <StatusBadge status={monitor.status} />
                        </div>
                        <div className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                          {monitor.url}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="hidden text-right sm:block">
                          <div className="text-xs font-semibold">
                            {monitor.responseTimeMs !== null
                              ? `${monitor.responseTimeMs} ms`
                              : '—'}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {formatRelativeTime(monitor.lastCheckedAt)}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => onRecheckMonitor(monitor.id)}
                          disabled={isChecking}
                          title="Check now"
                          aria-label={`Check ${monitor.name}`}
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${isChecking ? 'animate-spin' : ''}`}
                          />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
            <div>
              <CardTitle>Recent Checks</CardTitle>
              <CardDescription>Latest live check events.</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('history')}
            >
              History
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No checks recorded yet"
                description="Run a website check above to see real-time availability logs appear here."
              />
            ) : (
              <div className="space-y-3">
                {history.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border bg-muted/30 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-medium">
                        {item.url}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span>{formatShortTime(item.checkedAt)}</span>
                        <span>•</span>
                        <span>
                          {item.statusCode ? `HTTP ${item.statusCode}` : 'No HTTP'}
                        </span>
                        <span>•</span>
                        <span>{item.responseTimeMs} ms</span>
                      </div>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
