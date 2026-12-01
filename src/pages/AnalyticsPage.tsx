import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  CheckCircle2,
  Database,
  Info,
  Sparkles,
  TrendingUp,
  WifiOff,
} from 'lucide-react';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DEMO_RECENT_ACTIVITY,
  DEMO_RESPONSE_SERIES,
  DEMO_SUMMARY,
} from '@/lib/demoAnalytics';
import { cn, formatDateTime, formatShortTime } from '@/lib/utils';
import type { HistoryEntry } from '@/types/monitoring';

interface AnalyticsPageProps {
  history: HistoryEntry[];
}

export function AnalyticsPage({ history }: AnalyticsPageProps) {
  const hasLive = history.length > 0;
  const [dataSource, setDataSource] = useState<'live' | 'demo'>(
    hasLive ? 'live' : 'demo'
  );

  const effectiveSource =
    dataSource === 'live' && !hasLive ? 'demo' : dataSource;

  const metrics = useMemo(() => {
    if (effectiveSource === 'demo') {
      return {
        uptimePct: Math.round(DEMO_SUMMARY.uptimePercentage),
        successfulChecks: DEMO_SUMMARY.successfulChecks,
        failedChecks: DEMO_SUMMARY.failedChecks,
        avgResponseMs: DEMO_SUMMARY.averageResponseTimeMs,
        chartSeries: DEMO_RESPONSE_SERIES,
        activity: DEMO_RECENT_ACTIVITY.map((d) => ({
          id: d.id,
          url: d.url,
          status: d.status,
          statusCode: d.statusCode,
          responseTimeMs: d.responseTimeMs,
          checkedAt: d.checkedAt,
          isDemo: true,
        })),
      };
    }

    const successfulChecks = history.filter((h) => h.status === 'UP').length;
    const failedChecks = history.filter((h) => h.status === 'DOWN').length;
    const total = history.length;
    const uptimePct = total > 0 ? Math.round((successfulChecks / total) * 100) : 0;
    const upEntries = history.filter((h) => h.status === 'UP');
    const avgResponseMs =
      upEntries.length > 0
        ? Math.round(
            upEntries.reduce((sum, h) => sum + h.responseTimeMs, 0) /
              upEntries.length
          )
        : 0;

    const chartSeries = [...history]
      .slice(0, 14)
      .reverse()
      .map((entry) => ({
        label: formatShortTime(entry.checkedAt),
        responseTimeMs: entry.responseTimeMs,
        uptimePct: entry.status === 'UP' ? 100 : 0,
        source: 'live' as const,
      }));

    const activity = history.slice(0, 8).map((h) => ({
      id: h.id,
      url: h.url,
      status: h.status,
      statusCode: h.statusCode,
      responseTimeMs: h.responseTimeMs,
      checkedAt: h.checkedAt,
      isDemo: false,
    }));

    return {
      uptimePct,
      successfulChecks,
      failedChecks,
      avgResponseMs,
      chartSeries,
      activity,
    };
  }, [effectiveSource, history]);

  const outcomeBars = [
    { name: 'Successful (UP)', count: metrics.successfulChecks, color: '#10b981' },
    { name: 'Failed (DOWN)', count: metrics.failedChecks, color: '#f43f5e' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
            <Info className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">
                {effectiveSource === 'demo'
                  ? 'Viewing Demo Baseline Analytics'
                  : 'Viewing Live Monitoring Analytics'}
              </span>
              <Badge
                variant={effectiveSource === 'demo' ? 'warning' : 'success'}
              >
                {effectiveSource === 'demo' ? 'Demo Data' : 'Live Backend Data'}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {effectiveSource === 'demo'
                ? 'Sample baseline metrics are shown separately from live checks. Run website checks to populate real monitoring analytics.'
                : `Computed directly from ${history.length} live backend availability check${history.length === 1 ? '' : 's'}.`}
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 rounded-xl border bg-muted/50 p-1">
          <button
            type="button"
            disabled={!hasLive}
            onClick={() => setDataSource('live')}
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-45',
              effectiveSource === 'live'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Database className="h-3.5 w-3.5" />
            Live Results ({history.length})
          </button>
          <button
            type="button"
            onClick={() => setDataSource('demo')}
            className={cn(
              'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
              effectiveSource === 'demo'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Demo Baseline
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Uptime Percentage"
          value={metrics.uptimePct}
          suffix="%"
          subtitle={
            effectiveSource === 'demo'
              ? 'Demo baseline availability'
              : 'Live checks availability'
          }
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          title="Successful Checks"
          value={metrics.successfulChecks}
          subtitle="Websites reachable (UP)"
          icon={CheckCircle2}
          tone="green"
          delay={0.05}
        />
        <StatCard
          title="Failed Checks"
          value={metrics.failedChecks}
          subtitle="Unreachable or timed out"
          icon={WifiOff}
          tone="rose"
          delay={0.1}
        />
        <StatCard
          title="Avg Response Time"
          value={metrics.avgResponseMs}
          suffix="ms"
          subtitle="Average server latency"
          icon={Activity}
          tone="slate"
          delay={0.15}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Response Time Trend (ms)</CardTitle>
              <CardDescription>
                Latency progression across recent checks
              </CardDescription>
            </div>
            <Badge variant={effectiveSource === 'demo' ? 'warning' : 'success'}>
              {effectiveSource === 'demo' ? 'Demo Series' : 'Live Series'}
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={metrics.chartSeries}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border/70"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11 }}
                    className="fill-muted-foreground"
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    unit="ms"
                    className="fill-muted-foreground"
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid hsl(var(--border))',
                      backgroundColor: 'hsl(var(--card))',
                      color: 'hsl(var(--foreground))',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="responseTimeMs"
                    name="Response Time (ms)"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#latencyGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Check Outcomes</CardTitle>
            <CardDescription>
              Successful vs failed check distribution
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={outcomeBars}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border/70"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    className="fill-muted-foreground"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11 }}
                    className="fill-muted-foreground"
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid hsl(var(--border))',
                      backgroundColor: 'hsl(var(--card))',
                      color: 'hsl(var(--foreground))',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" name="Checks" radius={[10, 10, 0, 0]}>
                    {outcomeBars.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle>Recent Monitoring Activity</CardTitle>
            <CardDescription>
              {effectiveSource === 'demo'
                ? 'Illustrative demo monitoring events'
                : 'Latest actual checks recorded by the backend'}
            </CardDescription>
          </div>
          <Badge variant={effectiveSource === 'demo' ? 'warning' : 'success'}>
            {effectiveSource === 'demo' ? 'Demo Activity' : 'Live Activity'}
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {metrics.activity.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-mono text-xs font-semibold">
                      {item.url}
                    </span>
                    <Badge variant={item.isDemo ? 'warning' : 'outline'}>
                      {item.isDemo ? 'Demo' : 'Live'}
                    </Badge>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(item.checkedAt)} •{' '}
                    {item.statusCode
                      ? `HTTP ${item.statusCode}`
                      : 'No HTTP response'}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-medium">
                    {item.responseTimeMs} ms
                  </span>
                  <StatusBadge status={item.status} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
