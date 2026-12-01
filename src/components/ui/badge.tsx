import type { ComponentProps } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { feedbackTones, type FeedbackTone } from './feedback-tone';

const badgeVariants = cva(
  'inline-flex w-fit max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs leading-tight font-medium [overflow-wrap:anywhere] [&>svg]:size-3.5 [&>svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: feedbackTones.neutral,
        outline: 'border-border bg-transparent text-foreground',
        destructive: feedbackTones.destructive,
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export function Badge({
  variant,
  className,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export function StatusBadge({
  tone = 'neutral',
  className,
  ...props
}: ComponentProps<'span'> & { tone?: FeedbackTone }) {
  return (
    <Badge
      data-slot="status-badge"
      variant="outline"
      className={cn(feedbackTones[tone], className)}
      {...props}
    />
  );
}
