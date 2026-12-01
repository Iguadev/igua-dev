import { cn } from '@/lib/utils';
import styles from './brand-loader.module.css';

type BrandLoaderProps = {
  label: string;
  className?: string;
};

export function BrandLoader({ label, className }: BrandLoaderProps) {
  return (
    <span
      data-slot="brand-loader"
      role="status"
      aria-atomic="true"
      className={cn(
        'flex min-h-40 w-full flex-col items-center justify-center gap-4 rounded-panel border border-border bg-card p-panel text-center text-card-foreground',
        className,
      )}
    >
      <picture aria-hidden="true" className="block w-18 shrink-0">
        <source media="(prefers-reduced-motion: reduce)" srcSet="/brand/symbol-reverse.svg" />
        <img
          src="/brand/loader.gif"
          alt=""
          width={240}
          height={200}
          className="block h-auto w-full"
        />
      </picture>
      <span className={cn(styles.label, 'font-display text-2xl leading-tight wrap-anywhere')}>
        {label}
        <span className={styles.liquid} aria-hidden="true">
          {label}
        </span>
      </span>
    </span>
  );
}
