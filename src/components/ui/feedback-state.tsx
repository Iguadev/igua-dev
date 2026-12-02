import type { ComponentProps, ReactNode } from 'react';
import { CircleAlert, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

type FeedbackStateProps = Omit<ComponentProps<'div'>, 'title' | 'children'> & {
  variant: 'empty' | 'error';
  title: string;
  description: ReactNode;
  action?: ReactNode;
};

export function FeedbackState({
  variant,
  title,
  description,
  action,
  className,
  ...props
}: FeedbackStateProps) {
  const Icon = variant === 'error' ? CircleAlert : Inbox;
  return (
    <div
      data-slot="feedback-state"
      data-variant={variant}
      role={variant === 'error' ? 'alert' : undefined}
      className={cn(
        'flex flex-col items-start gap-4 rounded-panel border border-border bg-card p-5 text-card-foreground sm:p-6',
        className,
      )}
      {...props}
    >
      <Icon
        aria-hidden="true"
        className={cn('size-6', variant === 'error' ? 'text-destructive' : 'text-muted-foreground')}
      />
      <div className="grid min-w-0 gap-1.5 [overflow-wrap:anywhere]">
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        <div className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          {description}
        </div>
      </div>
      {action && <div className="flex max-w-full flex-wrap gap-2">{action}</div>}
    </div>
  );
}
