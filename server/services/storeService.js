import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const MAX_HISTORY_ITEMS = 250;

const DEFAULT_MONITORS = [
  {
    id: 'mon-google',
    name: 'Google Search',
    url: 'https://www.google.com',
    status: 'PENDING',
    statusCode: null,
    httpCategory: null,
    responseTimeMs: null,
    lastCheckedAt: null,
    error: null,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'mon-github',
    name: 'GitHub',
    url: 'https://github.com',
    status: 'PENDING',
    statusCode: null,
    httpCategory: null,
    responseTimeMs: null,
    lastCheckedAt: null,
    error: null,
    createdAt: '2026-12-01T09:05:00.000Z',
  },
  {
    id: 'mon-cloudflare',
    name: 'Cloudflare',
    url: 'https://www.cloudflare.com',
    status: 'PENDING',
    statusCode: null,
    httpCategory: null,
    responseTimeMs: null,
    lastCheckedAt: null,
    error: null,
    createdAt: '2026-12-01T09:10:00.000Z',
  },
  {
    id: 'mon-httpbin',
    name: 'Example Domain',
    url: 'https://example.com',
    status: 'PENDING',
    statusCode: null,
    httpCategory: null,
    responseTimeMs: null,
    lastCheckedAt: null,
    error: null,
    createdAt: '2026-12-01T09:15:00.000Z',
  },
];

let writeLock = Promise.resolve();

async function ensureStoreFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(STORE_PATH);
  } catch {
    const initial = {
      monitors: DEFAULT_MONITORS,
      history: [],
    };
    await fs.writeFile(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

async function readStore() {
  await ensureStoreFile();
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      monitors: Array.isArray(parsed.monitors) ? parsed.monitors : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return { monitors: [...DEFAULT_MONITORS], history: [] };
  }
}

async function withWriteLock(mutator) {
  const run = writeLock.then(async () => {
    const store = await readStore();
    const result = await mutator(store);
    await fs.writeFile(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
    return result;
  });
  writeLock = run.catch(() => {});
  return run;
}

export async function getMonitors() {
  const store = await readStore();
  return store.monitors;
}

export async function getMonitorById(id) {
  const store = await readStore();
  return store.monitors.find((m) => m.id === id) || null;
}

export async function addMonitor({ name, url }) {
  return withWriteLock((store) => {
    const exists = store.monitors.find(
      (m) => m.url.toLowerCase() === url.toLowerCase()
    );
    if (exists) {
      const err = new Error('This website URL is already in your monitoring list.');
      err.code = 'DUPLICATE_MONITOR';
      throw err;
    }

    const hostname = new URL(url).hostname.replace(/^www\./, '');
    const monitor = {
      id: `mon-${crypto.randomUUID().slice(0, 8)}`,
      name: (name && name.trim()) || hostname,
      url,
      status: 'PENDING',
      statusCode: null,
      httpCategory: null,
      responseTimeMs: null,
      lastCheckedAt: null,
      error: null,
      createdAt: new Date().toISOString(),
    };

    store.monitors.unshift(monitor);
    return monitor;
  });
}

export async function updateMonitorWithResult(id, result) {
  return withWriteLock((store) => {
    const monitor = store.monitors.find((m) => m.id === id);
    if (!monitor) return null;

    monitor.status = result.status;
    monitor.statusCode = result.statusCode;
    monitor.httpCategory = result.httpCategory;
    monitor.responseTimeMs = result.responseTimeMs;
    monitor.lastCheckedAt = result.checkedAt;
    monitor.error = result.error;
    return monitor;
  });
}

export async function deleteMonitor(id) {
  return withWriteLock((store) => {
    const index = store.monitors.findIndex((m) => m.id === id);
    if (index === -1) return false;
    store.monitors.splice(index, 1);
    return true;
  });
}

export async function getHistory({ status } = {}) {
  const store = await readStore();
  if (!status || status === 'all') {
    return store.history;
  }
  const normalized = status.toUpperCase();
  if (normalized === 'ONLINE' || normalized === 'UP') {
    return store.history.filter((entry) => entry.status === 'UP');
  }
  if (normalized === 'OFFLINE' || normalized === 'DOWN') {
    return store.history.filter((entry) => entry.status === 'DOWN');
  }
  return store.history;
}

export async function addHistoryEntry(checkResult, source = 'manual') {
  return withWriteLock((store) => {
    const entry = {
      id: `chk-${crypto.randomUUID().slice(0, 8)}`,
      url: checkResult.url,
      finalUrl: checkResult.finalUrl,
      status: checkResult.status,
      reachable: checkResult.reachable,
      statusCode: checkResult.statusCode,
      httpCategory: checkResult.httpCategory,
      responseTimeMs: checkResult.responseTimeMs,
      checkedAt: checkResult.checkedAt,
      error: checkResult.error,
      source,
    };

    store.history.unshift(entry);
    if (store.history.length > MAX_HISTORY_ITEMS) {
      store.history = store.history.slice(0, MAX_HISTORY_ITEMS);
    }
    return entry;
  });
}

export async function clearHistory() {
  return withWriteLock((store) => {
    const removedCount = store.history.length;
    store.history = [];
    return removedCount;
  });
}
