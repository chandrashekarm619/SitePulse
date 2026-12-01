import type { DemoActivityItem, DemoChartPoint } from '@/types/monitoring';

export const DEMO_RESPONSE_SERIES: DemoChartPoint[] = [
  { label: '08:00', responseTimeMs: 142, uptimePct: 100, source: 'demo' },
  { label: '09:00', responseTimeMs: 165, uptimePct: 100, source: 'demo' },
  { label: '10:00', responseTimeMs: 138, uptimePct: 100, source: 'demo' },
  { label: '11:00', responseTimeMs: 214, uptimePct: 98.5, source: 'demo' },
  { label: '12:00', responseTimeMs: 189, uptimePct: 100, source: 'demo' },
  { label: '13:00', responseTimeMs: 276, uptimePct: 96.0, source: 'demo' },
  { label: '14:00', responseTimeMs: 158, uptimePct: 100, source: 'demo' },
  { label: '15:00', responseTimeMs: 149, uptimePct: 100, source: 'demo' },
  { label: '16:00', responseTimeMs: 171, uptimePct: 100, source: 'demo' },
  { label: '17:00', responseTimeMs: 134, uptimePct: 100, source: 'demo' },
];

export const DEMO_RECENT_ACTIVITY: DemoActivityItem[] = [
  {
    id: 'demo-1',
    url: 'https://www.google.com',
    status: 'UP',
    statusCode: 200,
    responseTimeMs: 138,
    checkedAt: '2026-12-01T10:30:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-2',
    url: 'https://github.com',
    status: 'UP',
    statusCode: 200,
    responseTimeMs: 184,
    checkedAt: '2026-12-01T10:25:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-3',
    url: 'https://api.example-staging.test',
    status: 'DOWN',
    statusCode: null,
    responseTimeMs: 10000,
    checkedAt: '2026-12-01T10:20:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-4',
    url: 'https://www.cloudflare.com',
    status: 'UP',
    statusCode: 200,
    responseTimeMs: 92,
    checkedAt: '2026-12-01T10:15:00.000Z',
    isDemo: true,
  },
  {
    id: 'demo-5',
    url: 'https://httpstat.us/503',
    status: 'UP',
    statusCode: 503,
    responseTimeMs: 245,
    checkedAt: '2026-12-01T10:10:00.000Z',
    isDemo: true,
  },
];

export const DEMO_SUMMARY = {
  uptimePercentage: 94.2,
  successfulChecks: 49,
  failedChecks: 3,
  averageResponseTimeMs: 170,
};
