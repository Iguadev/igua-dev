import { Suspense } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CalendarCheck,
  CalendarDays,
  FolderGit2,
  GraduationCap,
  UsersRound,
} from 'lucide-react';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { requireMember } from '@/features/auth/guards';
import {
  nextRegisteredEvent,
  type NextRegisteredEvent,
} from '@/features/events/next-registered-event';
import { events } from '@/lib/data';
import { eventDate } from '@/lib/utils';
import { CampusCourseList } from './campus-course-list';
import {
  initialCourseEnrollments,
  recentCampusCourses,
  type CampusCourseEnrollment,
} from './campus-courses';
import { NextEventPass } from './next-event-pass';
import styles from './campus-overview.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: { absolute: `${t('Mi espacio')} | IGUA.DEV` },
    description: t('Consultá tus cursos, encuentros y proyectos desde tu espacio en IGUA.DEV.'),
  };
}

const coursesCatalog = '/dashboard/courses?tab=marketplace';
type JourneyCounts = { upcoming: number | null; attended: number | null; projects: number | null };

export default async function Dashboard() {
  const [{ t }, { client, user }] = await Promise.all([getI18n(), requireMember()]);
  const now = new Date().toISOString();
  const counts = Promise.all([
    client
      .from('event_registrations')
      .select('id, events!inner(id)', { count: 'exact', head: true })
      .eq('member_id', user.id)
      .in('status', ['confirmed', 'waitlisted'])
      .eq('events.status', 'published')
      .gt('events.starts_at', now),
    client
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('member_id', user.id)
      .eq('status', 'confirmed')
      .not('attended_at', 'is', null),
    client.from('projects').select('id', { count: 'exact', head: true }).eq('owner_id', user.id),
  ]).then(([upcoming, attended, projects]): JourneyCounts => ({
    upcoming: upcoming.error ? null : (upcoming.count ?? 0),
    attended: attended.error ? null : (attended.count ?? 0),
    projects: projects.error ? null : (projects.count ?? 0),
  }));
  const coursesInProgress = initialCourseEnrollments.filter(
    ({ status }) => status === 'in-progress',
  );
  const recentCourses = recentCampusCourses(coursesInProgress);
  const course = recentCourses[0];
  const nextEvent = course ? null : nextRegisteredEvent().catch(() => 'unavailable' as const);

  return (
    <div className={styles.overview}>
      <h1 className="sr-only">{t('Mi espacio')}</h1>

      <div className={styles.columns}>
        <div className={styles.mainColumn}>
          <section aria-labelledby="campus-next-step">
            <h2 id="campus-next-step" className={styles.sectionHeading}>
              {t('Tu próximo paso')}
            </h2>
            <Suspense
              fallback={<Skeleton className="h-40" role="status" aria-label={t('Cargando…')} />}
            >
              <NextStep course={course} event={nextEvent} />
            </Suspense>
          </section>

          <section aria-labelledby="campus-activity">
            <h2 className={styles.sectionHeading} id="campus-activity">
              {t('Mi recorrido')}
            </h2>
            <Suspense
              fallback={<Skeleton className="h-20" role="status" aria-label={t('Cargando…')} />}
            >
              <Journey counts={counts} coursesInProgress={coursesInProgress.length} />
            </Suspense>
          </section>

          <section aria-labelledby="campus-courses">
            <div className={styles.sectionBar}>
              <h2 className={styles.sectionHeading} id="campus-courses">
                {t('Mis cursos')}
              </h2>
              <Link href="/dashboard/courses" className={styles.sectionLink}>
                {t('Ver mis cursos')}
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            {recentCourses.length ? (
              <CampusCourseList courses={recentCourses} />
            ) : (
              <Card className={styles.courseEmpty}>
                <GraduationCap size={23} strokeWidth={1.7} aria-hidden="true" />
                <div>
                  <h3>{t('Todavía no estás haciendo ningún curso.')}</h3>
                  <p>{t('Cuando empieces un curso, lo vas a encontrar acá.')}</p>
                </div>
              </Card>
            )}
          </section>
        </div>

        <aside className={styles.rail}>
          <section aria-labelledby="campus-agenda">
            <div className={styles.sectionBar}>
              <h2 className={styles.sectionHeading} id="campus-agenda">
                {t('Próximos encuentros')}
              </h2>
              <Link href="/dashboard/events?tab=agenda" className={styles.sectionLink}>
                {t('Ver agenda')}
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <Card className={styles.panel}>
              <Suspense
                fallback={
                  <div
                    className={styles.agendaEmpty}
                    role="status"
                    aria-label={t('Cargando eventos…')}
                  >
                    <Skeleton className="size-9" />
                    <Skeleton className="h-5 w-36 max-w-full" />
                  </div>
                }
              >
                <Agenda now={now} />
              </Suspense>
            </Card>
          </section>

          <section aria-labelledby="campus-community">
            <h2 className={styles.sectionHeading} id="campus-community">
              {t('Comunidad')}
            </h2>
            <Card className={styles.panel}>
              <ul className={styles.communityList} role="list">
                <li>
                  <Link href="/dashboard/resources" className={styles.railLink}>
                    <span className={styles.railIcon}>
                      <Bookmark size={18} aria-hidden="true" />
                    </span>
                    <span>{t('Recursos guardados')}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link href="/members" className={styles.railLink}>
                    <span className={styles.railIcon}>
                      <UsersRound size={18} aria-hidden="true" />
                    </span>
                    <span>{t('Directorio de miembros')}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </Card>
          </section>
        </aside>
      </div>
    </div>
  );
}

async function NextStep({
  course,
  event,
}: {
  course?: CampusCourseEnrollment;
  event: Promise<NextRegisteredEvent | 'unavailable' | null> | null;
}) {
  const [{ t }, nextEvent] = await Promise.all([getI18n(), event]);
  if (nextEvent && nextEvent !== 'unavailable') return <NextEventPass event={nextEvent} />;

  return (
    <>
      <Card className={styles.actionCard}>
        <div className={styles.actionVisual} aria-hidden="true">
          <Image src="/campus/learning.webp" alt="" fill sizes="(max-width: 540px) 0px, 280px" />
        </div>
        <div className={styles.actionContent}>
          <h3>{course?.title ?? t('Encontrá qué aprender ahora')}</h3>
          {!course && <p>{t('Explorá cursos, rutas de aprendizaje y talleres.')}</p>}
          <Button asChild>
            <Link href={course?.href ?? coursesCatalog}>
              {course ? t('Retomar curso') : t('Explorar catálogo')}
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </Card>
      {nextEvent === 'unavailable' && (
        <p className={styles.unavailable} role="status">
          {t('No pudimos cargar tus inscripciones.')}
        </p>
      )}
    </>
  );
}

async function Journey({
  counts,
  coursesInProgress,
}: {
  counts: Promise<JourneyCounts>;
  coursesInProgress: number;
}) {
  const [{ t, language }, { upcoming, attended, projects }] = await Promise.all([
    getI18n(),
    counts,
  ]);
  const number = new Intl.NumberFormat(languageTags[language]);
  const activity = [
    {
      icon: GraduationCap,
      label: t('Cursos en progreso'),
      value: coursesInProgress,
      href: '/dashboard/courses',
    },
    {
      icon: CalendarDays,
      label: t('Próximas inscripciones'),
      value: upcoming,
      href: '/dashboard/events',
    },
    {
      icon: CalendarCheck,
      label: t('Asistencias registradas'),
      value: attended,
      href: attended ? '/dashboard/events#event-history' : '/dashboard/events',
    },
    {
      icon: FolderGit2,
      label: t('Proyectos propios'),
      value: projects,
      href: '/dashboard/projects',
    },
  ];

  return (
    <ul className={styles.activity} role="list">
      {activity.map(({ icon: Icon, label, value, href }) => (
        <li key={label}>
          <Link href={href} className={styles.metric}>
            <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
            <span className={styles.metricLabel}>{label}</span>
            <span className={styles.metricValue}>
              {value === null ? (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">{t('No disponible')}</span>
                </>
              ) : (
                number.format(value)
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function Agenda({ now }: { now: string }) {
  const [{ t, language }, all] = await Promise.all([getI18n(), events().catch(() => null)]);
  const locale = languageTags[language];
  const upcoming = all
    ?.filter((event) => event.status === 'published' && Date.parse(event.ends_at) > Date.parse(now))
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))
    .slice(0, 3);

  if (!upcoming?.length) {
    return (
      <div className={styles.agendaEmpty}>
        <CalendarDays size={21} strokeWidth={1.7} aria-hidden="true" />
        <p>
          {all ? t('Todavía no hay encuentros programados.') : t('No pudimos cargar la agenda.')}
        </p>
      </div>
    );
  }

  return (
    <ul className={styles.agendaList} role="list">
      {upcoming.map((event) => {
        const start = new Date(event.starts_at);
        const date = new Intl.DateTimeFormat(locale, {
          day: 'numeric',
          month: 'short',
          timeZone: event.time_zone,
        }).formatToParts(start);
        const time = new Intl.DateTimeFormat(locale, {
          timeStyle: 'short',
          timeZone: event.time_zone,
        }).format(start);

        return (
          <li key={event.id}>
            <Link href={`/events/${event.slug}`} className={styles.agendaLink}>
              <span className={styles.dateTile} aria-hidden="true">
                <strong>{date.find(({ type }) => type === 'day')?.value}</strong>
                <span>{date.find(({ type }) => type === 'month')?.value}</span>
              </span>
              <span className={styles.agendaInfo}>
                <strong>{event.title}</strong>
                <time dateTime={event.starts_at}>
                  <span aria-hidden="true">{time}</span>
                  <span className="sr-only">
                    {eventDate(event.starts_at, event.time_zone, locale)}
                  </span>
                </time>
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
