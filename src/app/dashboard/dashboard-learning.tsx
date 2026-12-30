import { ArrowUpRight, Bookmark, ChevronRight } from 'lucide-react';
import Link from '@/components/localized-link';
import { learningPaths } from '@/features/resources/learning-paths';
import { getI18n } from '@/lib/i18n/server';
import { CampusCourseList } from './campus-course-list';
import type { CampusCourseEnrollment } from './campus-courses';
import { learningData } from './learning-data';
import { PathIcon } from './learning-paths';
import styles from './campus-overview.module.css';

export async function DashboardLearning({
  courses,
}: {
  courses: readonly CampusCourseEnrollment[];
}) {
  const [{ t }, { resources, bookmarks, savedIds }] = await Promise.all([
    getI18n(),
    learningData(),
  ]);
  const saved = bookmarks.slice(0, 3);
  const paths = learningPaths(resources ?? []);

  return (
    <>
      {courses.length > 0 && (
        <section aria-labelledby="campus-courses">
          <div className={styles.sectionBar}>
            <h2 id="campus-courses">{t('Cursos en progreso')}</h2>
            <Link href="/dashboard/courses">{t('Ver mis cursos')}</Link>
          </div>
          <CampusCourseList courses={courses} />
        </section>
      )}
      {(saved.length > 0 || !savedIds || !resources) && (
        <section aria-labelledby="campus-saved">
          <div className={styles.sectionBar}>
            <h2 id="campus-saved">{t('Recursos guardados')}</h2>
            <Link href="/dashboard/resources">{t('Ver todos')}</Link>
          </div>
          {saved.length ? (
            <ul className={styles.list} role="list">
              {saved.map((resource) => (
                <li key={resource.id}>
                  <a
                    className={styles.row}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className={styles.icon}>
                      <Bookmark size={18} aria-hidden="true" />
                    </span>
                    <span className={styles.detail}>
                      <strong>{t(resource.title)}</strong>
                      <span>{resource.provider}</span>
                    </span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                    <span className="sr-only">{t('Abrir recurso en una pestaña nueva.')}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty} role="status">
              {t('Tus recursos guardados no están disponibles en este momento.')}
            </p>
          )}
        </section>
      )}
      {paths.length > 0 && (
        <section aria-labelledby="campus-paths">
          <div className={styles.sectionBar}>
            <h2 id="campus-paths">{t('Rutas de aprendizaje')}</h2>
            <Link href="/dashboard/courses?tab=marketplace">{t('Ver catálogo')}</Link>
          </div>
          <ul className={styles.list} role="list">
            {paths.map((path) => {
              return (
                <li key={path.id}>
                  <Link className={styles.row} href={`/dashboard/courses/${path.id}`}>
                    <span className={styles.icon} data-path={path.id}>
                      <PathIcon id={path.id} />
                    </span>
                    <span className={styles.detail}>
                      <strong>{t(path.title)}</strong>
                      <span>{t(path.description)}</span>
                    </span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
