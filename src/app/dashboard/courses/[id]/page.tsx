import { ArrowUpRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from '@/components/localized-link';
import { ResourceSaveButton } from '@/components/resource-save-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { findResources } from '@/features/resources/catalog';
import { externalCourses, learningPaths } from '@/features/resources/learning-paths';
import { savedResources } from '@/features/resources/saved';
import { resourceCatalog } from '@/lib/data';
import { getI18n } from '@/lib/i18n/server';
import { CampusBanner } from '../../campus-banner';
import styles from '../../campus-learning.module.css';

export default async function LearningDetail({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, { t, language }, resources, saved] = await Promise.all([
    params,
    getI18n(),
    resourceCatalog(),
    savedResources(),
  ]);
  const localized = findResources('', 'all', t, language, resources);
  const path = learningPaths(localized).find((entry) => entry.id === id);
  const course = externalCourses(localized).find((entry) => entry.id === id);
  const entry = path ?? course;
  if (!entry) notFound();
  const savedIds = new Set<string>(saved.ids);

  return (
    <>
      <CampusBanner section="courses" title={t(entry.title)} description={t(entry.description)}>
        <Button asChild variant="outline">
          <Link href="/dashboard/courses?tab=marketplace">{t('Volver al catálogo')}</Link>
        </Button>
      </CampusBanner>

      {path && (
        <section className={styles.section}>
          <h2>{t('Pasos de la ruta')}</h2>
          <ol className={styles.learningSteps}>
            {path.steps.map((resource) => (
              <li key={resource.id}>
                <Card>
                  <CardHeader>
                    <p className="text-sm text-muted-foreground">{resource.provider}</p>
                    <CardTitle>{t(resource.title)}</CardTitle>
                    <CardDescription>{t(resource.description)}</CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Badge variant="secondary">{t(resource.format)}</Badge>
                    <Badge variant="secondary">{t(resource.language)}</Badge>
                    <Button asChild variant="outline" size="sm">
                      <a href={resource.url} target="_blank" rel="noopener noreferrer">
                        {t('Abrir recurso')}
                        <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                        <span className="sr-only"> {t('Abrir recurso en una pestaña nueva.')}</span>
                      </a>
                    </Button>
                    {saved.status === 'available' && (
                      <ResourceSaveButton
                        resourceId={resource.id}
                        title={t(resource.title)}
                        saved={savedIds.has(resource.id)}
                      />
                    )}
                  </CardFooter>
                </Card>
              </li>
            ))}
          </ol>
        </section>
      )}

      {course && (
        <section className={styles.section}>
          <h2>{t('Detalles del curso')}</h2>
          <Card>
            <CardHeader>
              <CardTitle>{course.provider}</CardTitle>
              <CardDescription>
                {t('El contenido y el acceso se gestionan en el sitio del curso.')}
              </CardDescription>
            </CardHeader>
            <CardFooter>
              <Badge variant="secondary">{t(course.format)}</Badge>
              <Badge variant="secondary">{t(course.language)}</Badge>
              <Button asChild>
                <a href={course.url} target="_blank" rel="noopener noreferrer">
                  {t('Abrir curso externo')}
                  <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                  <span className="sr-only"> {t('Abrir recurso en una pestaña nueva.')}</span>
                </a>
              </Button>
              {saved.status === 'available' && (
                <ResourceSaveButton
                  resourceId={course.id}
                  title={t(course.title)}
                  saved={savedIds.has(course.id)}
                />
              )}
            </CardFooter>
          </Card>
        </section>
      )}
    </>
  );
}
