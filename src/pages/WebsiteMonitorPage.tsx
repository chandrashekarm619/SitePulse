import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  CheckSquare,
  Globe,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { AddMonitorDialog } from '@/components/AddMonitorDialog';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime, formatRelativeTime } from '@/lib/utils';
import type { Monitor } from '@/types/monitoring';

interface WebsiteMonitorPageProps {
  monitors: Monitor[];
  checkingMonitorIds: Set<string>;
  batchChecking: boolean;
  onAddMonitor: (input: { name?: string; url: string }) => Promise<Monitor>;
  onRecheckMonitor: (id: string) => Promise<void>;
  onRecheckMultiple: (ids?: string[]) => Promise<void>;
  onRemoveMonitor: (id: string, name?: string) => Promise<void>;
}

export function WebsiteMonitorPage({
  monitors,
  checkingMonitorIds,
  batchChecking,
  onAddMonitor,
  onRecheckMonitor,
  onRecheckMultiple,
  onRemoveMonitor,
}: WebsiteMonitorPageProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());

  const allSelected =
    monitors.length > 0 && monitors.every((m) => selectedIds.has(m.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(monitors.map((m) => m.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleCheckSelected = async () => {
    const ids = Array.from(selectedIds);
    await onRecheckMultiple(ids);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl">
              Monitored Websites
              <Badge variant="default">{monitors.length}</Badge>
            </CardTitle>
            <CardDescription className="mt-1">
              Track uptime, HTTP codes, and response latency across multiple endpoints.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.size > 0 && (
              <Button
                variant="secondary"
                onClick={handleCheckSelected}
                disabled={batchChecking}
              >
                <CheckSquare className="h-4 w-4" />
                Check Selected ({selectedIds.size})
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => onRecheckMultiple()}
              disabled={batchChecking || monitors.length === 0}
            >
              <RefreshCw
                className={`h-4 w-4 ${batchChecking ? 'animate-spin' : ''}`}
              />
              Check All
            </Button>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Website
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {monitors.length === 0 ? (
            <EmptyState
              icon={Globe}
              title="Your monitor list is empty"
              description="Add websites to track their online status, HTTP status codes, and response latency."
              action={
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Add Your First Website
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all websites"
                      className="h-4 w-4 rounded border-input accent-primary cursor-pointer"
                    />
                  </TableHead>
                  <TableHead>Website</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>HTTP</TableHead>
                  <TableHead>Response Time</TableHead>
                  <TableHead>Last Checked</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monitors.map((monitor, idx) => {
                  const isChecking =
                    batchChecking || checkingMonitorIds.has(monitor.id);
                  return (
                    <motion.tr
                      key={monitor.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, delay: idx * 0.03 }}
                      className="border-b transition-colors hover:bg-muted/40 last:border-0"
                    >
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(monitor.id)}
                          onChange={() => toggleSelectOne(monitor.id)}
                          aria-label={`Select ${monitor.name}`}
                          className="h-4 w-4 rounded border-input accent-primary cursor-pointer"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{monitor.name}</div>
                        <a
                          href={monitor.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-primary hover:underline"
                        >
                          {monitor.url}
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                        {monitor.error && (
                          <div className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                            {monitor.error}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={monitor.status} />
                      </TableCell>
                      <TableCell>
                        {monitor.statusCode ? (
                          <Badge
                            variant={
                              monitor.statusCode >= 400 ? 'warning' : 'secondary'
                            }
                          >
                            {monitor.statusCode}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-medium">
                        {monitor.responseTimeMs !== null
                          ? `${monitor.responseTimeMs} ms`
                          : '—'}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs font-medium">
                          {formatRelativeTime(monitor.lastCheckedAt)}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {formatDateTime(monitor.lastCheckedAt)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onRecheckMonitor(monitor.id)}
                            disabled={isChecking}
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 ${isChecking ? 'animate-spin' : ''}`}
                            />
                            Check
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() =>
                              onRemoveMonitor(monitor.id, monitor.name)
                            }
                            aria-label={`Remove ${monitor.name}`}
                            title="Remove monitor"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AddMonitorDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAdd={onAddMonitor}
      />
    </div>
  );
}
