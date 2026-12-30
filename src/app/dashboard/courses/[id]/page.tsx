import { ArrowLeft, Bookmark } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from '@/components/localized-link';
import { externalCourses, learningPaths } from '@/features/resources/learning-paths';
import { getI18n } from '@/lib/i18n/server';
import { learningData } from '../../learning-data';
import { LearningError } from '../../learning-feedback';
import { PathIcon, PathList } from '../../learning-paths';
import styles from '../../campus-learning.module.css';
import { CourseFeature } from '../course-feature';
import { LearningResourceCard } from '../resource-card';

export default async function LearningDetail({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, { t }, { resources, savedIds }] = await Promise.all([
    params,
    getI18n(),
    learningData(),
  ]);
  const retry = `/dashboard/courses/${encodeURIComponent(id)}`;
  if (!resources) return <LearningError retry={retry} />;

  const paths = learningPaths(resources);
  const path = paths.find((entry) => entry.id === id);
  const course = externalCourses(resources).find((entry) => entry.id === id);
  if (!path && !course) notFound();

  return (
    <div className={styles.learning}>
      <nav className={styles.sectionBar} aria-label={t('Cursos')}>
        <Link href="/dashboard/courses?tab=marketplace">
          <ArrowLeft size={16} aria-hidden="true" />
          {t('Volver al catálogo')}
        </Link>
        <Link href="/dashboard/resources">
          <Bookmark size={16} aria-hidden="true" />
          {t('Recursos guardados')}
        </Link>
      </nav>
      {!savedIds && <LearningError bookmarks retry={retry} />}
      {path && (
        <>
          <header className={styles.pathHeader} data-path={path.id}>
            <span className={styles.pathIcon}>
              <PathIcon id={path.id} />
            </span>
            <div>
              <h1>{t(path.title)}</h1>
              <p>{t(path.description)}</p>
            </div>
          </header>
          <section className={styles.section} aria-labelledby="learning-steps">
            <h2 id="learning-steps">{t('Pasos de la ruta')}</h2>
            <ol className={styles.steps} role="list" data-path={path.id}>
              {path.steps.map((resource, index) => (
                <li key={resource.id}>
                  <LearningResourceCard
                    resource={resource}
                    saved={savedIds?.has(resource.id)}
                    step={index + 1}
                  />
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
      {course && (
        <div className={styles.sections}>
          <CourseFeature item={course} mode="detail" saved={savedIds?.has(course.id)} />
          <PathList paths={paths} savedIds={savedIds} />
        </div>
      )}
    </div>
  );
}
