import type { ComponentProps } from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { feedbackTones, type FeedbackTone } from './feedback-tone';

const icons = {
  neutral: Info,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  destructive: CircleAlert,
};

export function Alert({
  tone = 'neutral',
  className,
  children,
  ...props
}: ComponentProps<'div'> & { tone?: FeedbackTone }) {
  const Icon = icons[tone];
  return (
    <div
      data-slot="alert"
      role={tone === 'destructive' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-control border p-4',
        feedbackTones[tone],
        className,
      )}
      {...props}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="grid min-w-0 gap-1">{children}</div>
    </div>
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-title"
      className={cn('text-sm leading-snug font-semibold [overflow-wrap:anywhere]', className)}
      {...props}
    />
  );
}

export function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        'text-sm leading-relaxed [overflow-wrap:anywhere] [&_a]:underline [&_a]:underline-offset-4',
        className,
      )}
      {...props}
    />
  );
}
