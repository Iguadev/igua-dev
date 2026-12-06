import { ArrowUpRight } from 'lucide-react';
import Link from '@/components/localized-link';
import { ResourceSaveButton } from '@/components/resource-save-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FeedbackState } from '@/components/ui/feedback-state';
import { findResources } from '@/features/resources/catalog';
import { savedResources } from '@/features/resources/saved';
import { resourceCatalog } from '@/lib/data';
import { getI18n } from '@/lib/i18n/server';
import { CampusBanner } from '../campus-banner';
import styles from '../campus-learning.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return { title: { absolute: `${t('Recursos guardados')} | IGUA.DEV` } };
}

export default async function SavedResourcesPage() {
  const [{ t, language }, state, resources] = await Promise.all([
    getI18n(),
    savedResources(),
    resourceCatalog(),
  ]);
  const entries = new Map(
    findResources('', 'all', t, language, resources).map((resource) => [resource.id, resource]),
  );
  const saved = state.ids.flatMap((id) => {
    const resource = entries.get(id);
    return resource ? [resource] : [];
  });

  return (
    <>
      <CampusBanner section="courses" title={t('Recursos guardados')}>
        <Button asChild>
          <Link href="/recursos">{t('Explorar recursos')}</Link>
        </Button>
      </CampusBanner>
      <section className={styles.section}>
        <h2 className="sr-only">{t('Recursos')}</h2>
        {state.status === 'unavailable' ? (
          <FeedbackState
            variant="error"
            title={t('Tus recursos guardados no están disponibles en este momento.')}
            description={t('Revisá tu conexión e intentá de nuevo en un momento.')}
          />
        ) : saved.length ? (
          <ul className={styles.learningGrid}>
            {saved.map((resource) => (
              <li key={resource.id}>
                <Card className="h-full">
                  <CardHeader>
                    <p className="text-sm text-muted-foreground">{resource.provider}</p>
                    <CardTitle>{t(resource.title)}</CardTitle>
                    <CardDescription>{t(resource.description)}</CardDescription>
                  </CardHeader>
                  <CardFooter className="mt-auto">
                    <Badge variant="secondary">{t(resource.format)}</Badge>
                    <Button asChild variant="outline" size="sm">
                      <a href={resource.url} target="_blank" rel="noopener noreferrer">
                        {t('Abrir recurso')}
                        <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                        <span className="sr-only"> {t('Abrir recurso en una pestaña nueva.')}</span>
                      </a>
                    </Button>
                    <ResourceSaveButton resourceId={resource.id} title={t(resource.title)} saved />
                  </CardFooter>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <FeedbackState
            variant="empty"
            title={t('Todavía no guardaste recursos.')}
            description={t(
              'Guardá una guía o un tutorial de la biblioteca para volver cuando quieras.',
            )}
            action={
              <Button asChild variant="outline">
                <Link href="/recursos">{t('Explorar recursos')}</Link>
              </Button>
            }
          />
        )}
      </section>
    </>
  );
}
