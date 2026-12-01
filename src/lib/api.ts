import type {
  CheckResult,
  HealthStatus,
  HistoryEntry,
  HistoryFilter,
  Monitor,
} from '@/types/monitoring';

const API_BASE = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof payload?.error === 'string'
        ? payload.error
        : `Request failed with HTTP ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export async function fetchHealth(): Promise<HealthStatus> {
  return request<HealthStatus>('/health');
}

export async function checkWebsite(url: string): Promise<CheckResult> {
  return request<CheckResult>('/check', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
}

export async function fetchMonitors(): Promise<Monitor[]> {
  const data = await request<{ monitors: Monitor[] }>('/monitors');
  return data.monitors;
}

export async function addMonitor(input: {
  name?: string;
  url: string;
  checkNow?: boolean;
}): Promise<Monitor> {
  const data = await request<{ monitor: Monitor }>('/monitors', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.monitor;
}

export async function checkMonitorById(id: string): Promise<{
  monitor: Monitor;
  result: CheckResult;
}> {
  return request<{ monitor: Monitor; result: CheckResult }>(
    `/monitors/${encodeURIComponent(id)}/check`,
    { method: 'POST' }
  );
}

export async function checkAllMonitors(ids?: string[]): Promise<{
  checkedCount: number;
  monitors: Monitor[];
}> {
  return request<{ checkedCount: number; monitors: Monitor[] }>(
    '/monitors/check-all',
    {
      method: 'POST',
      body: JSON.stringify(ids && ids.length > 0 ? { ids } : {}),
    }
  );
}

export async function deleteMonitor(id: string): Promise<void> {
  await request<{ deleted: boolean }>(`/monitors/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchHistory(
  filter: HistoryFilter = 'all'
): Promise<HistoryEntry[]> {
  const query = filter === 'all' ? '' : `?status=${encodeURIComponent(filter)}`;
  const data = await request<{ history: HistoryEntry[] }>(`/history${query}`);
  return data.history;
}

export async function clearHistory(): Promise<{ removedCount: number }> {
  return request<{ cleared: boolean; removedCount: number }>('/history', {
    method: 'DELETE',
  });
}
