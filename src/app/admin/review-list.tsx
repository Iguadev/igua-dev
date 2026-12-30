import { ArrowLeft, ChevronLeft, ChevronRight, Inbox, Search, SearchX, X } from 'lucide-react';
import type { ReactNode } from 'react';
import Link from '@/components/localized-link';
import {
  reviewHref,
  reviewPageSize,
  type ReviewFilters,
  type ReviewPath,
} from '@/features/admin/review-list';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import styles from './review.module.css';

type Row = { id: string; title: string; subtitle: ReactNode; mark: ReactNode };

export async function ReviewList({
  path,
  filters,
  page,
  keyword,
  selected,
  rows,
  total,
  search,
  sort,
  empty,
  label,
  children,
}: {
  path: ReviewPath;
  filters: ReviewFilters;
  page: number;
  keyword: string;
  selected?: string;
  rows: Row[];
  total: number | null;
  search: string;
  sort: string;
  empty: string;
  label: string;
  children: ReactNode;
}) {
  const { language, t } = await getI18n();
  const format = new Intl.NumberFormat(languageTags[language]);
  const link = (target: number, id?: string) =>
    reviewHref(path, filters, keyword, target, id ? { id } : {});
  const selectedRow = rows.find((r) => r.id === selected);
  const current = selectedRow ?? rows[0];
  const hasNext = total === null ? rows.length === reviewPageSize : total > page * reviewPageSize;
  return (
    <div className={styles.workspace} data-detail={!!selectedRow} data-empty={!rows.length}>
      <section className={styles.list} aria-label={label}>
        <form
          action={languagePath(language, path)}
          method="get"
          role="search"
          className={styles.search}
          key={keyword}
        >
          {Object.entries(filters).map(([name, value]) => (
            <input type="hidden" name={name} value={value} key={name} />
          ))}
          <input
            type="search"
            name="q"
            aria-label={search}
            placeholder={search}
            defaultValue={keyword}
            maxLength={100}
          />
          {keyword && (
            <Link href={reviewHref(path, filters)} aria-label={t('Limpiar búsqueda')}>
              <X size={16} aria-hidden />
            </Link>
          )}
          <button type="submit" aria-label={t('Buscar')}>
            <Search size={18} aria-hidden />
          </button>
        </form>
        {rows.length ? (
          <>
            <div className={styles.summary}>
              <span aria-live="polite">
                {total === null
                  ? t('Total no disponible')
                  : t('Resultados: {count}').replace('{count}', format.format(total))}
              </span>
              <span>{sort}</span>
            </div>
            <ul className={styles.rows}>
              {rows.map((row) => (
                <li key={row.id}>
                  <Link
                    href={link(page, row.id)}
                    aria-current={row === current ? 'true' : undefined}
                  >
                    <span className={styles.mark} aria-hidden>
                      {row.mark}
                    </span>
                    <span className={styles.rowText}>
                      <strong>{row.title}</strong>
                      <span>{row.subtitle}</span>
                    </span>
                    <ChevronRight size={16} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className={styles.empty} role="status">
            {keyword ? <SearchX size={30} aria-hidden /> : <Inbox size={30} aria-hidden />}
            <h2>{keyword ? t('No hay resultados para esta búsqueda.') : empty}</h2>
            {keyword && (
              <Link className={styles.link} href={reviewHref(path, filters)}>
                {t('Limpiar búsqueda')}
              </Link>
            )}
          </div>
        )}
        {(page > 1 || hasNext) && (
          <nav aria-label={t('Páginas de resultados')} className={styles.pages}>
            {page > 1 && (
              <Link href={link(page - 1)} aria-label={t('Anterior')}>
                <ChevronLeft size={18} aria-hidden />
              </Link>
            )}
            <span aria-current="page">
              {format.format(page)}
              {total !== null &&
                total > 0 &&
                ` / ${format.format(Math.ceil(total / reviewPageSize))}`}
            </span>
            {hasNext && (
              <Link href={link(page + 1)} aria-label={t('Siguiente')}>
                <ChevronRight size={18} aria-hidden />
              </Link>
            )}
          </nav>
        )}
      </section>
      {current && (
        <div className={styles.details}>
          <Link className={styles.back} href={link(page)}>
            <ArrowLeft size={16} aria-hidden />
            {t('Volver a la lista')}
          </Link>
          <article key={current.id} aria-label={current.title}>
            {children}
          </article>
        </div>
      )}
    </div>
  );
}
