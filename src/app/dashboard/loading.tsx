import { Suspense } from 'react';
import { getI18n } from '@/lib/i18n/server';
import styles from './campus-views.module.css';

export default function CampusLoading() {
  return (
    <div className={styles.loading} role="status" data-slot="campus-loading">
      <Suspense fallback={null}>
        <LoadingLabel />
      </Suspense>
      <div className={styles.loadingTitle} aria-hidden="true" />
      <div className={styles.loadingLine} aria-hidden="true" />
      <div className={styles.loadingPanel} aria-hidden="true" />
    </div>
  );
}

async function LoadingLabel() {
  const { t } = await getI18n();
  return <span className="sr-only">{t('Cargando…')}</span>;
}
