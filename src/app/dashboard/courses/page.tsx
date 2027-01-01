import { ArrowUpRight, Bookmark, CalendarDays, ChevronRight } from 'lucide-react';
import { Suspense } from 'react';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { externalCourses, learningPaths } from '@/features/resources/learning-paths';
import { productGuide } from '@/features/resources/product-mindset';
import { events } from '@/lib/data';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';
import { CampusCourseList } from '../campus-course-list';
import { initialCourseEnrollments, sortCampusCourses } from '../campus-courses';
import styles from '../campus-learning.module.css';
import { CampusViews } from '../campus-views';
import { learningData } from '../learning-data';
import { LearningError, LearningLoading } from '../learning-feedback';
import { PathList } from '../learning-paths';
import { CourseFeature } from './course-feature';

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
  const marketplace = tab === 'marketplace';
  const items = [
    { id: 'mine', label: t('Mis cursos'), href: coursesHref },
    { id: 'marketplace', label: t('Catálogo'), href: marketplaceHref },
  ];
  const enrolled = sortCampusCourses(initialCourseEnrollments);
  const guide = productGuide(language);

  return (
    <div className={styles.learning}>
      <header className={styles.header}>
        <h1>{t('Cursos')}</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/resources">
            <Bookmark size={16} aria-hidden="true" />
            {t('Recursos guardados')}
          </Link>
        </Button>
      </header>
      <CampusViews
        label={t('Vistas de cursos')}
        current={marketplace ? 'marketplace' : 'mine'}
        items={items}
        legacy={
          tab === undefined
            ? { hash: '#catalogo', href: languagePath(language, `${marketplaceHref}#catalogo`) }
            : undefined
        }
      >
        <div className={styles.sections} id={marketplace ? 'catalogo' : undefined}>
          {marketplace && (
            <section className={styles.section} aria-labelledby="product-guide">
              <h2 id="product-guide">{t(guide.format)}</h2>
              <Link href={guide.url} className={styles.path}>
                <h3>{t(guide.title)}</h3>
                <p>{t(guide.description)}</p>
                <span className={styles.pathAction}>
                  {t('Leer la guía')}
                  <ChevronRight size={16} aria-hidden="true" />
                </span>
              </Link>
            </section>
          )}
          {!marketplace && enrolled.length > 0 && (
            <section aria-labelledby="my-courses" className={styles.section}>
              <h2 id="my-courses">{t('Tus cursos')}</h2>
              <CampusCourseList courses={enrolled} />
            </section>
          )}
          <Suspense fallback={<LearningLoading label={t('Cargando…')} />}>
            <StudyOptions marketplace={marketplace} enrolled={enrolled.length > 0} />
          </Suspense>
          {marketplace && (
            <Suspense fallback={<LearningLoading label={t('Cargando eventos…')} />}>
              <Workshops />
            </Suspense>
          )}
        </div>
      </CampusViews>
    </div>
  );
}

async function StudyOptions({
  marketplace,
  enrolled,
}: {
  marketplace: boolean;
  enrolled: boolean;
}) {
  const [{ t }, { resources, savedIds, bookmarks }] = await Promise.all([
    getI18n(),
    learningData(),
  ]);
  const retry = marketplace ? marketplaceHref : coursesHref;
  if (!resources) return <LearningError retry={retry} />;

  const courses = externalCourses(marketplace ? resources : bookmarks);
  const paths = learningPaths(resources);
  const bookmarked = paths.filter((path) => path.steps.some((step) => savedIds?.has(step.id)));
  const personal = !marketplace && bookmarked.length > 0;
  const showSuggestion = !marketplace && !enrolled && !courses.length && savedIds !== null;

  return (
    <>
      {!savedIds && <LearningError bookmarks retry={retry} />}
      {showSuggestion && (
        <CourseFeature item={bookmarks[0]} mode="bookmark" saved={!!bookmarks.length} />
      )}
      {courses.map((course) => (
        <CourseFeature key={course.id} item={course} saved={savedIds?.has(course.id)} />
      ))}
      {marketplace && courses.length === 0 && <p>{t('Todavía no hay cursos disponibles.')}</p>}
      <PathList paths={personal ? bookmarked : paths} savedIds={savedIds} personal={personal} />
      {!marketplace && (enrolled || bookmarks.length > 0) && (
        <Link className={styles.more} href={marketplaceHref}>
          {t('Explorar catálogo')}
        </Link>
      )}
    </>
  );
}

async function Workshops() {
  const [{ t, language }, all] = await Promise.all([getI18n(), events().catch(() => null)]);
  const now = Date.now();
  const workshops = all?.filter(
    (event) =>
      event.status === 'published' &&
      Date.parse(event.starts_at) > now &&
      /^(?:taller(?:es)?|workshops?)\b/i.test(event.category.trim()),
  );

  return (
    <section className={styles.section} aria-labelledby="community-workshops">
      <div className={styles.sectionBar}>
        <h2 id="community-workshops">{t('Talleres de la comunidad')}</h2>
        <Link href="/dashboard/events?tab=agenda">{t('Ver agenda')}</Link>
      </div>
      {workshops?.length ? (
        <ul role="list" className={styles.workshops}>
          {workshops.map((workshop) => (
            <li key={workshop.id}>
              <Link href={`/events/${workshop.slug}`}>
                <CalendarDays size={20} aria-hidden="true" />
                <div>
                  <h3>{workshop.title}</h3>
                  <div className={styles.meta}>
                    <time dateTime={workshop.starts_at}>
                      {eventDate(workshop.starts_at, workshop.time_zone, languageTags[language])}
                    </time>
                    {workshop.modality !== 'online' && workshop.venues?.name && (
                      <span>{workshop.venues.name}</span>
                    )}
                    {workshop.modality === 'online' && <span>{t('Online')}</span>}
                    {workshop.modality === 'hybrid' && <span>{t('Híbrido')}</span>}
                  </div>
                </div>
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.notice} role="status">
          <CalendarDays size={19} aria-hidden="true" />
          <p>
            {workshops
              ? t('Todavía no hay talleres anunciados.')
              : t('No pudimos cargar la agenda.')}
          </p>
        </div>
      )}
    </section>
  );
}
