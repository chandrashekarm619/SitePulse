import { motion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { useAnimatedNumber } from '@/hooks/useAnimatedNumber';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: number;
  suffix?: string;
  subtitle: string;
  icon: LucideIcon;
  tone?: 'emerald' | 'green' | 'rose' | 'slate';
  delay?: number;
}

const TONE_MAP = {
  emerald: {
    iconWrap: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    glow: 'from-emerald-500/10 to-transparent',
  },
  green: {
    iconWrap: 'bg-green-500/12 text-green-600 dark:text-green-400',
    glow: 'from-green-500/10 to-transparent',
  },
  rose: {
    iconWrap: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
    glow: 'from-rose-500/10 to-transparent',
  },
  slate: {
    iconWrap: 'bg-primary/12 text-primary',
    glow: 'from-primary/10 to-transparent',
  },
};

export function StatCard({
  title,
  value,
  suffix = '',
  subtitle,
  icon: Icon,
  tone = 'emerald',
  delay = 0,
}: StatCardProps) {
  const animated = useAnimatedNumber(value);
  const styles = TONE_MAP[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay }}
      whileHover={{ y: -3 }}
      className="group relative overflow-hidden rounded-2xl border bg-card p-5 text-card-foreground shadow-soft transition-shadow duration-200 hover:shadow-soft-lg"
    >
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b opacity-60 transition-opacity group-hover:opacity-100',
          styles.glow
        )}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {title}
          </p>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="font-display text-3xl font-bold tracking-tight">
              {animated.toLocaleString()}
            </span>
            {suffix && (
              <span className="text-sm font-medium text-muted-foreground">
                {suffix}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">{subtitle}</p>
        </div>
        <div
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
            styles.iconWrap
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
