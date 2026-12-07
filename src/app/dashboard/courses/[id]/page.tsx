import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { findResources } from '@/features/resources/catalog';
import { externalCourses, learningPaths } from '@/features/resources/learning-paths';
import { savedResources } from '@/features/resources/saved';
import { resourceCatalog } from '@/lib/data';
import { getI18n } from '@/lib/i18n/server';
import { CampusBanner } from '../../campus-banner';
import styles from '../../campus-learning.module.css';
import { LearningResourceCard } from '../resource-card';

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
          <Link href="/dashboard/courses?tab=marketplace">
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            {t('Volver al catálogo')}
          </Link>
        </Button>
      </CampusBanner>

      {path && (
        <section className={styles.section} aria-labelledby="learning-steps">
          <h2 id="learning-steps">{t('Pasos de la ruta')}</h2>
          <ol className={styles.learningSteps}>
            {path.steps.map((resource) => (
              <li key={resource.id}>
                <LearningResourceCard
                  resource={resource}
                  saved={saved.status === 'available' ? savedIds.has(resource.id) : undefined}
                />
              </li>
            ))}
          </ol>
        </section>
      )}

      {course && (
        <section className={styles.section} aria-labelledby="course-details">
          <h2 id="course-details">{t('Detalles del curso')}</h2>
          <LearningResourceCard
            resource={course}
            saved={saved.status === 'available' ? savedIds.has(course.id) : undefined}
            externalCourse
          />
        </section>
      )}
    </>
  );
}
