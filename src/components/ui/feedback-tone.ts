export const feedbackTones = {
  neutral: 'border-border bg-muted text-muted-foreground',
  info: 'border-info-foreground/35 bg-info text-info-foreground',
  success: 'border-success-foreground/35 bg-success text-success-foreground',
  warning: 'border-warning-foreground/35 bg-warning text-warning-foreground',
  destructive: 'border-danger-foreground/35 bg-danger-surface text-danger-foreground',
} as const;

export type FeedbackTone = keyof typeof feedbackTones;
