import type { ComponentProps, ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import styles from './disclosure.module.css';

type DisclosureProps = ComponentProps<'details'> & {
  label: string;
  icon?: ReactNode;
};

export function Disclosure({ label, icon, children, className, ...props }: DisclosureProps) {
  return (
    <details className={cn(styles.disclosure, className)} {...props}>
      <summary className={styles.trigger}>
        {icon && (
          <span className={styles.icon} aria-hidden="true">
            {icon}
          </span>
        )}
        <span>{label}</span>
        <ChevronDown className={styles.chevron} size={16} aria-hidden="true" />
      </summary>
      <div className={styles.content}>{children}</div>
    </details>
  );
}
