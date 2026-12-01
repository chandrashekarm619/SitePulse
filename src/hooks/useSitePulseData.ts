import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import * as api from '@/lib/api';
import type {
  CheckResult,
  HealthStatus,
  HistoryEntry,
  Monitor,
} from '@/types/monitoring';

export function useSitePulseData() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [backendConnected, setBackendConnected] = useState<boolean>(true);
  const [initialLoading, setInitialLoading] = useState<boolean>(true);

  const [checkingUrl, setCheckingUrl] = useState<boolean>(false);
  const [latestCheck, setLatestCheck] = useState<CheckResult | null>(null);
  const [checkingMonitorIds, setCheckingMonitorIds] = useState<Set<string>>(
    () => new Set()
  );
  const [batchChecking, setBatchChecking] = useState<boolean>(false);

  const refreshAll = useCallback(async () => {
    try {
      const [healthRes, monitorsRes, historyRes] = await Promise.all([
        api.fetchHealth(),
        api.fetchMonitors(),
        api.fetchHistory('all'),
      ]);
      setHealth(healthRes);
      setMonitors(monitorsRes);
      setHistory(historyRes);
      setBackendConnected(true);
    } catch (err) {
      setBackendConnected(false);
      console.error('Failed to sync with SitePulse backend:', err);
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const runInstantCheck = useCallback(async (url: string) => {
    setCheckingUrl(true);
    try {
      const result = await api.checkWebsite(url);
      setLatestCheck(result);
      const updatedHistory = await api.fetchHistory('all');
      setHistory(updatedHistory);
      setBackendConnected(true);

      if (result.status === 'UP') {
        toast.success(`${result.url} is UP`, {
          description: `HTTP ${result.statusCode ?? 'OK'} in ${result.responseTimeMs} ms`,
        });
      } else {
        toast.error(`${result.url} is DOWN`, {
          description: result.error || 'Target website could not be reached.',
        });
      }
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Check failed.';
      toast.error('Website check failed', { description: message });
      throw err;
    } finally {
      setCheckingUrl(false);
    }
  }, []);

  const createMonitor = useCallback(
    async (input: { name?: string; url: string }) => {
      try {
        const monitor = await api.addMonitor({ ...input, checkNow: true });
        const [monitorsRes, historyRes] = await Promise.all([
          api.fetchMonitors(),
          api.fetchHistory('all'),
        ]);
        setMonitors(monitorsRes);
        setHistory(historyRes);
        toast.success(`Added ${monitor.name} to monitors`, {
          description:
            monitor.status === 'UP'
              ? `Online (${monitor.responseTimeMs} ms)`
              : monitor.status === 'DOWN'
                ? 'Currently offline'
                : 'Ready to monitor',
        });
        return monitor;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Could not add monitor.';
        toast.error('Failed to add monitor', { description: message });
        throw err;
      }
    },
    []
  );

  const recheckMonitor = useCallback(async (id: string) => {
    setCheckingMonitorIds((prev) => new Set(prev).add(id));
    try {
      const { monitor, result } = await api.checkMonitorById(id);
      setMonitors((prev) => prev.map((m) => (m.id === id ? monitor : m)));
      const updatedHistory = await api.fetchHistory('all');
      setHistory(updatedHistory);

      if (result.status === 'UP') {
        toast.success(`${monitor.name} is UP`, {
          description: `HTTP ${result.statusCode} • ${result.responseTimeMs} ms`,
        });
      } else {
        toast.error(`${monitor.name} is DOWN`, {
          description: result.error || 'Site unreachable',
        });
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to check website.';
      toast.error('Monitor check failed', { description: message });
    } finally {
      setCheckingMonitorIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  }, []);

  const recheckMultipleMonitors = useCallback(async (ids?: string[]) => {
    setBatchChecking(true);
    try {
      const { checkedCount, monitors: updatedMonitors } =
        await api.checkAllMonitors(ids);
      setMonitors(updatedMonitors);
      const updatedHistory = await api.fetchHistory('all');
      setHistory(updatedHistory);
      toast.success(`Checked ${checkedCount} website${checkedCount === 1 ? '' : 's'}`, {
        description: 'All selected monitors have been updated.',
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Batch check failed.';
      toast.error('Batch check failed', { description: message });
    } finally {
      setBatchChecking(false);
    }
  }, []);

  const removeMonitor = useCallback(async (id: string, name?: string) => {
    try {
      await api.deleteMonitor(id);
      setMonitors((prev) => prev.filter((m) => m.id !== id));
      toast.success(`Removed ${name || 'website'} from monitors`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not delete monitor.';
      toast.error('Delete failed', { description: message });
    }
  }, []);

  const wipeHistory = useCallback(async () => {
    try {
      const { removedCount } = await api.clearHistory();
      setHistory([]);
      toast.success('Monitoring history cleared', {
        description: `Removed ${removedCount} recorded check${removedCount === 1 ? '' : 's'}.`,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not clear history.';
      toast.error('Failed to clear history', { description: message });
    }
  }, []);

  const stats = useMemo(() => {
    const totalMonitored = monitors.length;
    const onlineCount = monitors.filter((m) => m.status === 'UP').length;
    const offlineCount = monitors.filter((m) => m.status === 'DOWN').length;

    const measuredMonitors = monitors.filter(
      (m) => typeof m.responseTimeMs === 'number' && m.status === 'UP'
    );
    const avgFromMonitors =
      measuredMonitors.length > 0
        ? Math.round(
            measuredMonitors.reduce(
              (sum, m) => sum + (m.responseTimeMs ?? 0),
              0
            ) / measuredMonitors.length
          )
        : null;

    const measuredHistory = history.filter((h) => h.status === 'UP');
    const avgFromHistory =
      measuredHistory.length > 0
        ? Math.round(
            measuredHistory.reduce((sum, h) => sum + h.responseTimeMs, 0) /
              measuredHistory.length
          )
        : 0;

    return {
      totalMonitored,
      onlineCount,
      offlineCount,
      averageResponseTimeMs: avgFromMonitors ?? avgFromHistory,
    };
  }, [monitors, history]);

  return {
    monitors,
    history,
    health,
    backendConnected,
    initialLoading,
    checkingUrl,
    latestCheck,
    checkingMonitorIds,
    batchChecking,
    stats,
    refreshAll,
    runInstantCheck,
    createMonitor,
    recheckMonitor,
    recheckMultipleMonitors,
    removeMonitor,
    wipeHistory,
  };
}
