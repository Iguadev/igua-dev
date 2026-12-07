import Link from '@/components/localized-link';
import { ArrowRight, CalendarDays, GraduationCap, Route } from 'lucide-react';
import { Suspense, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { FeedbackState } from '@/components/ui/feedback-state';
import { externalCourses, learningPaths } from '@/features/resources/learning-paths';
import { events, resourceCatalog, type Event } from '@/lib/data';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';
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
    { id: 'marketplace', label: t('Catálogo'), href: marketplaceHref },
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
          description={t('Encontrá cursos externos y rutas para aprender a tu ritmo.')}
          action={
            <Button asChild>
              <Link href={marketplaceHref}>
                {t('Explorar cursos')}
                <ArrowRight data-icon="inline-end" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
      )}
    </section>
  );
}

async function Marketplace() {
  const agenda = events().catch(() => null);
  const [{ t }, catalog] = await Promise.all([getI18n(), resourceCatalog()]);
  const courses = externalCourses(catalog);
  const paths = learningPaths(catalog);

  return (
    <>
      <section className={styles.section} id="catalogo" aria-labelledby="external-courses">
        <h2 id="external-courses">{t('Cursos externos recomendados')}</h2>
        {courses.length ? (
          <ul className={styles.learningGrid} role="list">
            {courses.map((course) => (
              <CatalogCard
                key={course.id}
                id={course.id}
                kind="course"
                metadata={`${course.provider} · ${t(course.language)}`}
                title={t(course.title)}
                description={t(course.description)}
                href={`/dashboard/courses/${course.id}`}
                action={t('Ver detalles del curso')}
              />
            ))}
          </ul>
        ) : (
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
        )}
      </section>

      {paths.length > 0 && (
        <section className={styles.section} aria-labelledby="learning-paths">
          <h2 id="learning-paths">{t('Rutas de aprendizaje')}</h2>
          <ul className={styles.learningGrid} role="list">
            {paths.map((path) => (
              <CatalogCard
                key={path.id}
                id={path.id}
                kind="path"
                title={t(path.title)}
                description={t(path.description)}
                href={`/dashboard/courses/${path.id}`}
                action={t('Ver ruta')}
              />
            ))}
          </ul>
        </section>
      )}

      <section className={styles.section} aria-labelledby="community-workshops">
        <h2 id="community-workshops">{t('Talleres de la comunidad')}</h2>
        <Suspense
          fallback={
            <div className={styles.sectionPlaceholder} role="status">
              <span className="sr-only">{t('Cargando…')}</span>
            </div>
          }
        >
          <WorkshopList agenda={agenda} />
        </Suspense>
      </section>
    </>
  );
}

async function WorkshopList({ agenda }: { agenda: Promise<Event[] | null> }) {
  const [{ t, language }, all] = await Promise.all([getI18n(), agenda]);
  const now = Date.now();
  const workshops = all?.filter(
    (event) =>
      event.status === 'published' &&
      Date.parse(event.starts_at) > now &&
      /^(?:taller(?:es)?|workshops?)\b/i.test(event.category.trim()),
  );

  if (!workshops?.length) {
    return (
      <FeedbackState
        variant={workshops ? 'empty' : 'error'}
        title={
          workshops ? t('Todavía no hay talleres anunciados.') : t('No pudimos cargar la agenda.')
        }
        description={
          workshops
            ? t('Cuando se publique un taller, vas a encontrar los detalles acá.')
            : t('Revisá tu conexión e intentá de nuevo en un momento.')
        }
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard/events?tab=agenda">{t('Ver agenda')}</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className={styles.learningGrid} role="list">
      {workshops.map((workshop) => (
        <CatalogCard
          key={workshop.id}
          id={workshop.id}
          kind="workshop"
          metadata={
            <time dateTime={workshop.starts_at}>
              {eventDate(workshop.starts_at, workshop.time_zone, languageTags[language])}
            </time>
          }
          title={workshop.title}
          description={
            workshop.modality === 'online'
              ? t('Online')
              : workshop.modality === 'hybrid'
                ? [workshop.venues?.name, t('Híbrido')].filter(Boolean).join(' · ')
                : workshop.venues?.name
          }
          href={`/events/${workshop.slug}`}
          action={t('Ver detalles del taller')}
        />
      ))}
    </ul>
  );
}

const catalogIcons = { course: GraduationCap, path: Route, workshop: CalendarDays } as const;

function CatalogCard({
  id,
  kind,
  metadata,
  title,
  description,
  href,
  action,
}: {
  id: string;
  kind: keyof typeof catalogIcons;
  metadata?: ReactNode;
  title: string;
  description?: string;
  href: string;
  action: string;
}) {
  const Icon = catalogIcons[kind];
  const titleId = `catalog-${id}`;

  return (
    <li>
      <Link href={href} className={styles.catalogLink} aria-labelledby={titleId}>
        <article className={styles.catalogCard} data-kind={kind}>
          <span className={styles.learningIcon} aria-hidden="true">
            <Icon size={20} strokeWidth={1.75} />
          </span>
          <header className={styles.itemHeading}>
            <h3 id={titleId}>{title}</h3>
            {metadata && <p className={styles.itemMeta}>{metadata}</p>}
          </header>
          {description && <p className={styles.itemDescription}>{description}</p>}
          <p className={styles.catalogAction}>
            {action}
            <ArrowRight size={16} aria-hidden="true" />
          </p>
        </article>
      </Link>
    </li>
  );
}
