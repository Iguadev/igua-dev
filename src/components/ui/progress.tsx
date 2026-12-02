import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

type ProgressProps = Omit<ComponentProps<'progress'>, 'value' | 'max'> & {
  value?: number | null;
  max?: number;
};

export function Progress({ value, max = 100, className, ...props }: ProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100;
  const amount =
    typeof value === 'number' && Number.isFinite(value)
      ? Math.min(limit, Math.max(0, value))
      : undefined;
  return (
    <progress
      data-slot="progress"
      max={limit}
      value={amount}
      className={cn(
        'block h-2 w-full overflow-hidden rounded-full bg-muted accent-primary',
        amount !== undefined &&
          'appearance-none [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary',
        className,
      )}
      {...props}
    />
  );
}
