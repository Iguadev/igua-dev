import type { ComponentProps, ReactNode } from 'react';
import { BadgeCheck, CircleDashed, LockKeyhole, Medal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatusBadge } from './badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card';
import type { FeedbackTone } from './feedback-tone';
import { Progress } from './progress';

const states = {
  blocked: { icon: LockKeyhole, tone: 'neutral' },
  'in-progress': { icon: CircleDashed, tone: 'warning' },
  earned: { icon: BadgeCheck, tone: 'success' },
} as const satisfies Record<string, { icon: typeof LockKeyhole; tone: FeedbackTone }>;

export type AchievementStatus = keyof typeof states;

export function AchievementBadge({
  status,
  label,
  ...props
}: ComponentProps<'span'> & { status: AchievementStatus; label: string }) {
  const { icon: Icon, tone } = states[status];
  return (
    <StatusBadge tone={tone} {...props}>
      <Icon aria-hidden="true" />
      {label}
    </StatusBadge>
  );
}

type AchievementCardProps = Omit<ComponentProps<'div'>, 'title' | 'children'> & {
  status: AchievementStatus;
  title: string;
  description: ReactNode;
  statusLabel: string;
  icon?: ReactNode;
  progress?: { value: number; max?: number; label: string };
  action?: ReactNode;
};

export function AchievementCard({
  status,
  title,
  description,
  statusLabel,
  icon,
  progress,
  action,
  className,
  ...props
}: AchievementCardProps) {
  return (
    <Card
      data-slot="achievement-card"
      data-status={status}
      className={cn(status === 'earned' && 'border-success-foreground/35', className)}
      {...props}
    >
      <CardHeader>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <span
            aria-hidden="true"
            className={cn(
              'grid size-11 shrink-0 place-items-center rounded-control bg-muted text-muted-foreground [&>svg]:size-6',
              status === 'in-progress' && 'bg-warning text-warning-foreground',
              status === 'earned' && 'bg-success text-success-foreground',
            )}
          >
            {icon ?? <Medal />}
          </span>
          <AchievementBadge status={status} label={statusLabel} />
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      {progress && (
        <CardContent className="grid gap-2">
          <span className="text-sm text-muted-foreground tabular-nums">{progress.label}</span>
          <Progress value={progress.value} max={progress.max} aria-label={progress.label} />
        </CardContent>
      )}
      {action && <CardFooter>{action}</CardFooter>}
    </Card>
  );
}
