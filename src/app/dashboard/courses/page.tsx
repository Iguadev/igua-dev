import Link from '@/components/localized-link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FeedbackState } from '@/components/ui/feedback-state';
import { externalCourses, learningPaths } from '@/features/resources/learning-paths';
import { events, resourceCatalog } from '@/lib/data';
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
  const [{ t, language }, catalog, agenda] = await Promise.all([
    getI18n(),
    resourceCatalog(),
    events(),
  ]);
  const courses = externalCourses(catalog);
  const paths = learningPaths(catalog);
  const now = Date.now();
  const workshops = agenda.filter(
    (event) =>
      event.status === 'published' &&
      Date.parse(event.starts_at) > now &&
      /^(?:taller(?:es)?|workshops?)\b/i.test(event.category.trim()),
  );

  return (
    <>
      <section className={styles.section} id="catalogo">
        <h2>{t('Cursos externos recomendados')}</h2>
        {courses.length ? (
          <ul className={styles.learningGrid}>
            {courses.map((course) => (
              <CatalogCard
                key={course.id}
                eyebrow={course.provider}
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
        <section className={styles.section}>
          <h2>{t('Rutas de aprendizaje')}</h2>
          <ul className={styles.learningGrid}>
            {paths.map((path) => (
              <CatalogCard
                key={path.id}
                title={t(path.title)}
                description={t(path.description)}
                href={`/dashboard/courses/${path.id}`}
                action={t('Ver ruta')}
              />
            ))}
          </ul>
        </section>
      )}

      <section className={styles.section}>
        <h2>{t('Talleres de la comunidad')}</h2>
        {workshops.length ? (
          <ul className={styles.learningGrid}>
            {workshops.map((workshop) => (
              <CatalogCard
                key={workshop.id}
                eyebrow={
                  <time dateTime={workshop.starts_at}>
                    {eventDate(workshop.starts_at, workshop.time_zone, languageTags[language])}
                  </time>
                }
                title={workshop.title}
                description={workshop.venues?.name}
                href={`/events/${workshop.slug}`}
                action={t('Ver detalles del taller')}
              />
            ))}
          </ul>
        ) : (
          <FeedbackState
            variant="empty"
            title={t('Todavía no hay talleres anunciados.')}
            description={t('Cuando se publique un taller, vas a encontrar los detalles acá.')}
            action={
              <Button asChild variant="outline">
                <Link href="/dashboard/events?tab=agenda">{t('Ver agenda')}</Link>
              </Button>
            }
          />
        )}
      </section>
    </>
  );
}

function CatalogCard({
  eyebrow,
  title,
  description,
  href,
  action,
}: {
  eyebrow?: React.ReactNode;
  title: string;
  description?: string;
  href: string;
  action: string;
}) {
  return (
    <li>
      <Card className="h-full">
        <CardHeader>
          {eyebrow && <p className="text-sm text-muted-foreground">{eyebrow}</p>}
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardFooter className="mt-auto">
          <Button asChild size="sm" variant="outline">
            <Link href={href} aria-label={`${action} · ${title}`}>
              {action}
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </li>
  );
}
