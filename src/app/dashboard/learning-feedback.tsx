import { CircleAlert } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { languagePath } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import styles from './campus-learning.module.css';

export async function LearningError({
  retry,
  bookmarks = false,
}: {
  retry: string;
  bookmarks?: boolean;
}) {
  const { t, language } = await getI18n();
  return (
    <div className={styles.notice} role="alert">
      <CircleAlert size={19} aria-hidden="true" />
      <p>
        {bookmarks
          ? t('Tus recursos guardados no están disponibles en este momento.')
          : t('No pudimos cargar el catálogo.')}
      </p>
      <a href={languagePath(language, retry)}>{t('Volver a intentar')}</a>
    </div>
  );
}

export function LearningLoading({ label }: { label: string }) {
  return (
    <div role="status" className={styles.section}>
      <span className="sr-only">{label}</span>
      <Skeleton className="h-24 rounded-panel" />
      <Skeleton className="h-24 rounded-panel" />
    </div>
  );
}
