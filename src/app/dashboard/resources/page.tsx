import { ArrowUpRight } from 'lucide-react';
import { Suspense } from 'react';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { FeedbackState } from '@/components/ui/feedback-state';
import { findResources } from '@/features/resources/catalog';
import { savedResources } from '@/features/resources/saved';
import { resourceCatalog } from '@/lib/data';
import { getI18n } from '@/lib/i18n/server';
import { CampusBanner } from '../campus-banner';
import { LearningResourceCard } from '../courses/resource-card';
import styles from '../campus-learning.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: { absolute: `${t('Recursos guardados')} | IGUA.DEV` } };
}

export default async function SavedResourcesPage() {
  const { t } = await getI18n();

  return (
    <>
      <CampusBanner section="resources" title={t('Recursos guardados')}>
        <Button asChild>
          <Link href="/recursos">
            {t('Explorar recursos')}
            <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
          </Link>
        </Button>
      </CampusBanner>
      <section className={styles.section} aria-labelledby="saved-resources">
        <h2 id="saved-resources" className="sr-only">
          {t('Recursos')}
        </h2>
        <Suspense
          fallback={
            <div className={styles.sectionPlaceholder} role="status">
              <span className="sr-only">{t('Cargando…')}</span>
            </div>
          }
        >
          <SavedResources />
        </Suspense>
      </section>
    </>
  );
}

async function SavedResources() {
  const [{ t, language }, state] = await Promise.all([getI18n(), savedResources()]);

  if (state.status === 'unavailable') {
    return (
      <FeedbackState
        variant="error"
        title={t('Tus recursos guardados no están disponibles en este momento.')}
        description={t('Revisá tu conexión e intentá de nuevo en un momento.')}
      />
    );
  }

  const entries = state.ids.length
    ? findResources('', 'all', t, language, await resourceCatalog())
    : [];
  const byId = new Map(entries.map((resource) => [resource.id, resource]));
  const saved = state.ids.flatMap((id) => {
    const resource = byId.get(id);
    return resource ? [resource] : [];
  });

  return saved.length > 0 ? (
    <ul className={styles.learningGrid} role="list">
      {saved.map((resource) => (
        <li key={resource.id}>
          <LearningResourceCard resource={resource} saved />
        </li>
      ))}
    </ul>
  ) : (
    <FeedbackState
      variant="empty"
      title={t('Todavía no guardaste recursos.')}
      description={t('Guardá una guía o un tutorial de la biblioteca para volver cuando quieras.')}
    />
  );
}
