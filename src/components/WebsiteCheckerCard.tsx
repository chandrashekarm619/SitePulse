import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  Plus,
  Search,
  ServerCrash,
  ShieldCheck,
  Timer,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { StatusBadge } from '@/components/StatusBadge';
import { cn, extractSiteName, formatDateTime, validateUrlInput } from '@/lib/utils';
import type { CheckResult, Monitor } from '@/types/monitoring';

interface WebsiteCheckerCardProps {
  loading: boolean;
  latestResult: CheckResult | null;
  monitors: Monitor[];
  onCheck: (url: string) => Promise<CheckResult>;
  onAddMonitor: (input: { name?: string; url: string }) => Promise<Monitor>;
}

const QUICK_EXAMPLES = [
  'https://www.google.com',
  'https://github.com',
  'https://httpstat.us/503',
];

export function WebsiteCheckerCard({
  loading,
  latestResult,
  monitors,
  onCheck,
  onAddMonitor,
}: WebsiteCheckerCardProps) {
  const [urlInput, setUrlInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [addingMonitor, setAddingMonitor] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateUrlInput(urlInput);
    if (!check.valid || !check.normalizedUrl) {
      setValidationError(check.error || 'Invalid URL.');
      return;
    }

    setValidationError(null);
    setUrlInput(check.normalizedUrl);
    try {
      await onCheck(check.normalizedUrl);
    } catch (err) {
      if (err instanceof Error) {
        setValidationError(err.message);
      }
    }
  };

  const handleClear = () => {
    setUrlInput('');
    setValidationError(null);
  };

  const alreadyMonitored =
    latestResult &&
    monitors.some(
      (m) => m.url.toLowerCase() === latestResult.url.toLowerCase()
    );

  const handleAddCheckedSite = async () => {
    if (!latestResult || alreadyMonitored) return;
    setAddingMonitor(true);
    try {
      await onAddMonitor({
        name: extractSiteName(latestResult.url),
        url: latestResult.url,
      });
    } finally {
      setAddingMonitor(false);
    }
  };

  return (
    <Card className="overflow-hidden border-primary/15">
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
                <Globe className="h-4 w-4" />
              </span>
              Website Availability Checker
            </CardTitle>
            <CardDescription className="mt-1">
              Test any public HTTP or HTTPS endpoint directly from the SitePulse backend.
            </CardDescription>
          </div>
          <div className="hidden items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1 text-xs text-muted-foreground sm:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            SSRF &amp; Redirect Protected
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Enter website URL (e.g. https://google.com)"
                className={cn(
                  'h-12 pl-10 pr-10 text-sm sm:text-base',
                  validationError && 'border-destructive focus-visible:ring-destructive'
                )}
                aria-label="Website URL"
                disabled={loading}
              />
              {urlInput && !loading && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  aria-label="Clear URL input"
                  title="Clear input"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              {urlInput && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClear}
                  disabled={loading}
                  className="h-12 px-4 sm:hidden"
                >
                  Clear
                </Button>
              )}
              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="h-12 flex-1 px-6 font-semibold sm:flex-initial"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>Check Website</>
                )}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
              <span>Try:</span>
              {QUICK_EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    setUrlInput(example);
                    setValidationError(null);
                  }}
                  className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-foreground/80 hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {validationError && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{validationError}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading-state"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="flex items-center gap-3 rounded-2xl border border-dashed bg-muted/40 p-5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
              <div>
                <div className="text-sm font-semibold">
                  Running availability check...
                </div>
                <div className="text-xs text-muted-foreground">
                  Resolving DNS, validating target IP, and measuring HTTP response latency.
                </div>
              </div>
            </motion.div>
          )}

          {!loading && latestResult && (
            <motion.div
              key={latestResult.checkedAt + latestResult.url}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className={cn(
                'rounded-2xl border p-5 transition-colors',
                latestResult.status === 'UP'
                  ? 'border-emerald-500/25 bg-emerald-500/[0.04]'
                  : 'border-rose-500/25 bg-rose-500/[0.04]'
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={cn(
                      'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                      latestResult.status === 'UP'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    )}
                  >
                    {latestResult.status === 'UP' ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <ServerCrash className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <StatusBadge status={latestResult.status} size="md" />
                      <a
                        href={latestResult.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 truncate font-mono text-sm font-semibold hover:text-primary hover:underline"
                      >
                        {latestResult.url}
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    </div>
                    {latestResult.finalUrl !== latestResult.url && (
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        Redirected to:{' '}
                        <span className="font-mono">{latestResult.finalUrl}</span>
                      </p>
                    )}
                  </div>
                </div>

                <Button
                  variant={alreadyMonitored ? 'secondary' : 'outline'}
                  size="sm"
                  disabled={Boolean(alreadyMonitored) || addingMonitor}
                  onClick={handleAddCheckedSite}
                >
                  {addingMonitor ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  {alreadyMonitored ? 'In Monitor List' : 'Add to Monitor List'}
                </Button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border bg-background/80 p-3.5">
                  <div className="text-xs font-medium text-muted-foreground">
                    HTTP Status Code
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-display text-lg font-bold">
                      {latestResult.statusCode ?? 'N/A'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {latestResult.httpCategory}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border bg-background/80 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Timer className="h-3.5 w-3.5" />
                    Response Time
                  </div>
                  <div className="mt-1 font-display text-lg font-bold">
                    {latestResult.responseTimeMs} ms
                  </div>
                </div>

                <div className="rounded-xl border bg-background/80 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    Last Checked
                  </div>
                  <div className="mt-1 text-sm font-semibold">
                    {formatDateTime(latestResult.checkedAt)}
                  </div>
                </div>
              </div>

              {latestResult.statusNote && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{latestResult.statusNote}</span>
                </div>
              )}

              {latestResult.error && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{latestResult.error}</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
