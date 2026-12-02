import { ArrowRight } from 'lucide-react';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getI18n } from '@/lib/i18n/server';
import type { CampusCourseEnrollment } from './campus-courses';
import styles from './campus-learning.module.css';

export async function CampusCourseList({
  courses,
}: {
  courses: readonly CampusCourseEnrollment[];
}) {
  const { t } = await getI18n();
  const labels = {
    enrolled: t('Inscripto'),
    'in-progress': t('En progreso'),
    completed: t('Completado'),
  };

  return (
    <Card className={styles.courseListCard}>
      <ul className={styles.courseList}>
        {courses.map(({ id, title, href, status }) => (
          <li key={id}>
            <Link href={href} className={styles.courseLink}>
              <div className={styles.courseInfo}>
                <h3>{title}</h3>
                <StatusBadge tone={status === 'completed' ? 'success' : 'neutral'}>
                  {labels[status]}
                </StatusBadge>
              </div>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
