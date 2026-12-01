import { useState, type FormEvent } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { extractSiteName, validateUrlInput } from '@/lib/utils';
import type { Monitor } from '@/types/monitoring';

interface AddMonitorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (input: { name?: string; url: string }) => Promise<Monitor>;
}

export function AddMonitorDialog({
  open,
  onOpenChange,
  onAdd,
}: AddMonitorDialogProps) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateUrlInput(url);
    if (!check.valid || !check.normalizedUrl) {
      setError(check.error || 'Please enter a valid website URL.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onAdd({
        name: name.trim() || extractSiteName(check.normalizedUrl),
        url: check.normalizedUrl,
      });
      setName('');
      setUrl('');
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add website.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) {
          setError(null);
          onOpenChange(next);
        }
      }}
      title="Add Website to Monitor"
      description="SitePulse will run an immediate availability check upon adding."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Website Name (optional)
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Company Landing Page"
            disabled={submitting}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Website URL
          </label>
          <Input
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError(null);
            }}
            placeholder="https://example.com"
            disabled={submitting}
            required
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Adding...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Add Website
              </>
            )}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
