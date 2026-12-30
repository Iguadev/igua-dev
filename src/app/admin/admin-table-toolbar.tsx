import { Download, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { getI18n } from '@/lib/i18n/server';
import styles from './admin.module.css';

export async function AdminTableToolbar({
  action,
  searchId,
  searchLabel,
  query,
  maxLength,
  countLabel,
  exportHref,
  resetHref,
  children,
}: {
  action: string;
  searchId: string;
  searchLabel: string;
  query: string;
  maxLength: number;
  countLabel: string;
  exportHref?: string;
  resetHref?: string;
  children?: ReactNode;
}) {
  const { t } = await getI18n();
  return (
    <search className={styles.tableToolbar} aria-label={searchLabel}>
      <form
        key={exportHref ?? query}
        action={action}
        method="get"
        className={`form ${styles.tableFilters}`}
      >
        <div className={styles.tableQuery}>
          <label htmlFor={searchId}>{searchLabel}</label>
          <input id={searchId} name="q" type="search" defaultValue={query} maxLength={maxLength} />
        </div>
        {children}
        <Button type="submit" variant="outline" size="sm">
          <Search size={16} aria-hidden="true" />
          {t('Filtrar')}
        </Button>
        {resetHref && (
          <Link className="text-link self-center text-sm" href={resetHref}>
            {t('Limpiar filtros')}
          </Link>
        )}
      </form>
      <div className={styles.tableToolbarFooter}>
        <p className={styles.muted} aria-live="polite">
          {countLabel}
        </p>
        {exportHref && (
          <Button asChild variant="outline" size="sm">
            <a href={exportHref}>
              <Download size={16} aria-hidden="true" />
              {t('Exportar CSV')}
            </a>
          </Button>
        )}
      </div>
    </search>
  );
}
