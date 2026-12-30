import { ArrowUpRight, Bookmark, Route } from 'lucide-react';
import { Suspense } from 'react';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { resourceCategories, resourceSearchText } from '@/features/resources/catalog';
import { learningPaths } from '@/features/resources/learning-paths';
import { getI18n } from '@/lib/i18n/server';
import { CampusViews } from '../campus-views';
import { LearningResourceCard } from '../courses/resource-card';
import { learningData } from '../learning-data';
import { LearningError, LearningLoading } from '../learning-feedback';
import styles from '../campus-learning.module.css';
import { ResourceList } from './resource-list';

const savedHref = '/dashboard/resources';
const libraryHref = `${savedHref}?tab=library`;

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: { absolute: `${t('Recursos')} | IGUA.DEV` } };
}

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const [{ t }, { tab }] = await Promise.all([getI18n(), searchParams]);
  const library = tab === 'library';

  return (
    <div className={styles.learning}>
      <header className={styles.header}>
        <h1>{t('Recursos')}</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/courses?tab=marketplace#learning-paths">
            <Route size={17} aria-hidden="true" />
            {t('Rutas de aprendizaje')}
          </Link>
        </Button>
      </header>
      <CampusViews
        label={t('Vistas de recursos')}
        current={library ? 'library' : 'saved'}
        items={[
          { id: 'saved', label: t('Guardados'), href: savedHref },
          { id: 'library', label: t('Biblioteca'), href: libraryHref },
        ]}
      >
        <Suspense fallback={<LearningLoading label={t('Cargando…')} />}>
          <Collection library={library} />
        </Suspense>
        <Link className={styles.more} href="/recursos">
          {t('Ver biblioteca pública')} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </CampusViews>
    </div>
  );
}

async function Collection({ library }: { library: boolean }) {
  const [{ t }, { resources, savedIds, bookmarks }] = await Promise.all([
    getI18n(),
    learningData(),
  ]);
  const retry = library ? libraryHref : savedHref;
  if (!resources) return <LearningError retry={retry} />;
  if (!savedIds && !library)
    return (
      <div className={styles.section}>
        <LearningError bookmarks retry={retry} />
        <Link href={libraryHref} className={styles.more}>
          {t('Explorar recursos')}
        </Link>
      </div>
    );

  const entries = library ? resources : bookmarks;

  if (!library && !entries.length) {
    const starters = learningPaths(resources).map((path) => path.steps[0]);
    return (
      <div className={styles.sections}>
        <section className={styles.firstSave} aria-labelledby="saved-resources">
          <Bookmark size={26} aria-hidden="true" />
          <div>
            <h2 id="saved-resources">{t('Todavía no guardaste recursos.')}</h2>
            <p>{t('Usá el marcador para guardar una guía, un tutorial o un curso.')}</p>
          </div>
          <Button asChild size="sm">
            <Link href={libraryHref}>{t('Explorar recursos')}</Link>
          </Button>
        </section>
        {starters.length > 0 && (
          <section className={styles.section} aria-labelledby="suggestions">
            <h2 id="suggestions">{t('Recursos sugeridos')}</h2>
            <ul role="list" className={styles.resources}>
              {starters.map((entry) => (
                <li key={entry.id}>
                  <LearningResourceCard resource={entry} saved={false} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  const categories = new Set(entries.map((entry) => entry.category));
  const topics = resourceCategories.flatMap(({ id, label }) =>
    id !== 'all' && categories.has(id) ? [{ id, label: t(label) }] : [],
  );
  return (
    <section className={styles.section} aria-labelledby="saved-resources">
      <h2 className="sr-only" id="saved-resources">
        {library ? t('Biblioteca de recursos') : t('Recursos guardados')}
      </h2>
      {!savedIds && <LearningError bookmarks retry={retry} />}
      <ResourceList
        topics={topics}
        items={entries.map((resource) => ({
          id: resource.id,
          category: resource.category,
          text: resourceSearchText(resource, t),
          row: <LearningResourceCard resource={resource} saved={savedIds?.has(resource.id)} />,
        }))}
      />
    </section>
  );
}
