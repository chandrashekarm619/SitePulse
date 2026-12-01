import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary/15 text-primary',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground',
        success:
          'border-emerald-500/25 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
        destructive:
          'border-rose-500/25 bg-rose-500/12 text-rose-700 dark:text-rose-300',
        warning:
          'border-amber-500/25 bg-amber-500/12 text-amber-700 dark:text-amber-300',
        outline: 'text-foreground border-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
