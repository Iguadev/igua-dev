import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { FeedbackState } from '@/components/ui/feedback-state';
import { languagePath } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { CampusBanner } from '../campus-banner';
import { CampusCourseList } from '../campus-course-list';
import { initialCourseEnrollments, sortCampusCourses } from '../campus-courses';
import styles from '../campus-learning.module.css';
import { CampusViews } from '../campus-views';

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: { absolute: `${t('Mis cursos')} | IGUA.DEV` },
    description: t('Consultá tus cursos y explorá el catálogo del campus de IGUA.DEV.'),
  };
}

const coursesHref = '/dashboard/courses';
const marketplaceHref = `${coursesHref}?tab=marketplace`;

export default async function MyCourses({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const [{ language, t }, { tab }] = await Promise.all([getI18n(), searchParams]);
  const current = tab === 'marketplace' ? 'marketplace' : 'mine';
  const items = [
    { id: 'mine', label: t('Mis cursos'), href: coursesHref },
    { id: 'marketplace', label: t('Marketplace'), href: marketplaceHref },
  ];

  return (
    <>
      <CampusBanner
        section="courses"
        title={t('Mis cursos')}
        description={t('Aprendé a tu ritmo y descubrí nuevos cursos.')}
      />
      <CampusViews
        label={t('Vistas de cursos')}
        current={current}
        items={items}
        legacy={
          tab === undefined
            ? { hash: '#catalogo', href: languagePath(language, `${marketplaceHref}#catalogo`) }
            : undefined
        }
      >
        <div className={styles.sections}>
          {current === 'marketplace' ? <Marketplace /> : <EnrolledCourses />}
        </div>
      </CampusViews>
    </>
  );
}

async function EnrolledCourses() {
  const { t } = await getI18n();
  const courses = sortCampusCourses(initialCourseEnrollments);

  return (
    <section className={styles.section} aria-labelledby="my-courses">
      <h2 id="my-courses">{t('Tus cursos')}</h2>
      {courses.length ? (
        <CampusCourseList courses={courses} />
      ) : (
        <FeedbackState
          variant="empty"
          title={t('Todavía no estás haciendo ningún curso.')}
          description={t('Cuando empieces un curso, lo vas a encontrar acá.')}
        />
      )}
    </section>
  );
}

async function Marketplace() {
  const { t } = await getI18n();

  return (
    <section className={styles.section} id="catalogo" aria-labelledby="available-courses">
      <h2 id="available-courses">{t('Cursos disponibles')}</h2>
      <p className="text-sm">{t('La mayoría de los cursos serán gratuitos.')}</p>
      <FeedbackState
        variant="empty"
        title={t('Todavía no hay cursos disponibles.')}
        description={t('Mientras tanto, podés explorar la biblioteca de recursos.')}
        action={
          <Button variant="outline" asChild>
            <Link href="/recursos">{t('Explorar recursos')}</Link>
          </Button>
        }
      />
    </section>
  );
}
