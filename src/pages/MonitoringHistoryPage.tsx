import { useMemo, useState } from 'react';
import { History, Search, Trash2 } from 'lucide-react';
import { EmptyState } from '@/components/EmptyState';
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
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn, formatDateTime } from '@/lib/utils';
import type { HistoryEntry, HistoryFilter } from '@/types/monitoring';

interface MonitoringHistoryPageProps {
  history: HistoryEntry[];
  onClearHistory: () => Promise<void>;
}

const FILTER_OPTIONS: Array<{ id: HistoryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'online', label: 'Online' },
  { id: 'offline', label: 'Offline' },
];

export function MonitoringHistoryPage({
  history,
  onClearHistory,
}: MonitoringHistoryPageProps) {
  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return history.filter((entry) => {
      if (filter === 'online' && entry.status !== 'UP') return false;
      if (filter === 'offline' && entry.status !== 'DOWN') return false;
      if (query && !entry.url.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [history, filter, search]);

  const counts = useMemo(
    () => ({
      all: history.length,
      online: history.filter((h) => h.status === 'UP').length,
      offline: history.filter((h) => h.status === 'DOWN').length,
    }),
    [history]
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle className="text-xl">Monitoring History</CardTitle>
            <CardDescription className="mt-1">
              Chronological log of all backend availability checks.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border bg-muted/50 p-1">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all',
                    filter === opt.id
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {opt.label}
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold">
                    {counts[opt.id]}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by URL..."
                className="h-9 pl-8 text-xs"
              />
            </div>

            {history.length > 0 && (
              <Button variant="outline" size="sm" onClick={onClearHistory}>
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {filtered.length === 0 ? (
            <EmptyState
              icon={History}
              title={
                history.length === 0
                  ? 'No monitoring history yet'
                  : 'No matching checks found'
              }
              description={
                history.length === 0
                  ? 'Run a check from the Dashboard or Website Monitor page to record live results.'
                  : 'Try switching the status filter or clearing the URL search.'
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Website URL</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>HTTP Status</TableHead>
                  <TableHead>Response Time</TableHead>
                  <TableHead>Date &amp; Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell>
                      <div className="font-mono text-xs font-medium">
                        {entry.url}
                      </div>
                      {entry.error && (
                        <div className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {entry.error}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={entry.status} />
                    </TableCell>
                    <TableCell>
                      {entry.statusCode ? (
                        <Badge
                          variant={
                            entry.statusCode >= 400 ? 'warning' : 'secondary'
                          }
                        >
                          {entry.statusCode} • {entry.httpCategory}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Unreachable
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-medium">
                      {entry.responseTimeMs} ms
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDateTime(entry.checkedAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
