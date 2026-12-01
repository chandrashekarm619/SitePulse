export type PageId =
  | 'dashboard'
  | 'monitors'
  | 'history'
  | 'analytics'
  | 'settings'
  | 'help';

export type WebsiteStatus = 'UP' | 'DOWN' | 'PENDING';

export type HistoryFilter = 'all' | 'online' | 'offline';

export interface CheckResult {
  url: string;
  finalUrl: string;
  status: 'UP' | 'DOWN';
  reachable: boolean;
  statusCode: number | null;
  statusText: string;
  httpCategory: string;
  statusNote: string | null;
  responseTimeMs: number;
  redirectCount: number;
  checkedAt: string;
  error: string | null;
}

export interface Monitor {
  id: string;
  name: string;
  url: string;
  status: WebsiteStatus;
  statusCode: number | null;
  httpCategory: string | null;
  responseTimeMs: number | null;
  lastCheckedAt: string | null;
  error: string | null;
  createdAt: string;
}

export interface HistoryEntry {
  id: string;
  url: string;
  finalUrl: string;
  status: 'UP' | 'DOWN';
  reachable: boolean;
  statusCode: number | null;
  httpCategory: string;
  responseTimeMs: number;
  checkedAt: string;
  error: string | null;
  source: 'checker' | 'monitor' | 'manual';
}

export interface HealthStatus {
  status: 'ok' | 'error';
  service: string;
  version: string;
  uptimeSeconds: number;
  timestamp: string;
}

export interface DemoChartPoint {
  label: string;
  responseTimeMs: number;
  uptimePct: number;
  source: 'demo';
}

export interface DemoActivityItem {
  id: string;
  url: string;
  status: 'UP' | 'DOWN';
  statusCode: number | null;
  responseTimeMs: number;
  checkedAt: string;
  isDemo: true;
}
