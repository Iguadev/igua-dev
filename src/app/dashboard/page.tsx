import { Suspense } from 'react';
import Image from 'next/image';
import {
  ArrowUpRight,
  Bell,
  Bookmark,
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  FolderGit2,
  GraduationCap,
  Library,
  Plus,
  Ticket,
  UsersRound,
} from 'lucide-react';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { requireMember } from '@/features/auth/guards';
import { activeRegistrations } from '@/features/events/next-registered-event';
import { savedResources } from '@/features/resources/saved';
import { events } from '@/lib/data';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate, eventTimeZone } from '@/lib/utils';
import { initialCourseEnrollments, recentCampusCourses } from './campus-courses';
import { DashboardLearning } from './dashboard-learning';
import { NextEventPass } from './next-event-pass';
import { dashboardSchedule } from './overview';
import styles from './campus-overview.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: { absolute: `${t('Mi espacio')} | IGUA.DEV` },
    description: t('Consultá tus cursos, encuentros y proyectos desde tu espacio en IGUA.DEV.'),
  };
}

type Member = Awaited<ReturnType<typeof requireMember>>;
type Schedule = ReturnType<typeof dashboardSchedule>;
const agendaHref = '/dashboard/events?tab=agenda';

export default async function Dashboard() {
  const [{ t, language }, member] = await Promise.all([getI18n(), requireMember()]);
  const name = member.profile?.display_name?.trim().split(/\s+/u)[0];
  const now = new Date();
  const date = new Intl.DateTimeFormat(languageTags[language], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: eventTimeZone,
  });
  const courses = recentCampusCourses(initialCourseEnrollments);
  const registrations = activeRegistrations(now.toISOString()).catch(() => null);
  const schedule = Promise.all([events().catch(() => null), registrations]).then(([all, active]) =>
    dashboardSchedule(all, active?.next ?? null, now.getTime(), !!active && !courses.length),
  );
  const fallback = (
    <div role="status">
      <span className="sr-only">{t('Cargando…')}</span>
      <Skeleton className="h-52 rounded-panel" />
    </div>
  );

  return (
    <div className={styles.overview}>
      <header className={styles.header}>
        <div>
          <h1>{name ? t('Hola, {nombre}').replace('{nombre}', () => name) : t('Mi espacio')}</h1>
          <p>
            <time dateTime={now.toISOString()}>{date.format(now)}</time>
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/projects?tab=compartir" aria-label={t('Compartir un proyecto')}>
            <Plus size={17} aria-hidden="true" />
            <span className={styles.fullLabel}>{t('Compartir un proyecto')}</span>
            <span className={styles.shortLabel}>{t('Proyecto')}</span>
          </Link>
        </Button>
      </header>

      <div className={styles.summary}>
        <section className={styles.feature} aria-label={t('Tu próximo paso')}>
          <div className={styles.panorama}>
            <Image src="/campus/community.webp" alt="" fill unoptimized loading="eager" />
          </div>
          <Suspense
            fallback={
              <div className={styles.featureCopy} role="status">
                <span className="sr-only">{t('Cargando…')}</span>
                <Skeleton className="h-4 w-32 bg-white/10" />
                <Skeleton className="h-8 w-4/5 bg-white/10" />
                <Skeleton className="mt-3 h-11 w-40 bg-white/10" />
              </div>
            }
          >
            <NextStep schedule={schedule} course={courses[0]} now={now.getTime()} />
          </Suspense>
        </section>
        <Suspense fallback={<Skeleton className="h-20" />}>
          <Activity member={member} registrations={registrations} />
        </Suspense>
      </div>

      <div className={styles.columns}>
        <div className={styles.column}>
          <Suspense fallback={fallback}>
            <DashboardLearning courses={courses} />
          </Suspense>
        </div>
        <aside className={styles.column}>
          <Suspense fallback={fallback}>
            <Agenda schedule={schedule} now={now.getTime()} />
          </Suspense>
          <section aria-labelledby="campus-community">
            <h2 id="campus-community">{t('Comunidad')}</h2>
            <ul className={styles.links} role="list">
              {[
                { href: '/members', label: t('Directorio de miembros'), Icon: UsersRound },
                { href: '/projects', label: t('Proyectos de la comunidad'), Icon: FolderGit2 },
                { href: '/recursos', label: t('Biblioteca de recursos'), Icon: Library },
              ].map(({ href, label, Icon }) => (
                <li key={href}>
                  <Link href={href} className={styles.row}>
                    <Icon size={18} aria-hidden="true" />
                    <span>{label}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

async function NextStep({
  schedule,
  course,
  now,
}: {
  schedule: Promise<Schedule>;
  course?: (typeof initialCourseEnrollments)[number];
  now: number;
}) {
  const [{ t }, { featured }] = await Promise.all([getI18n(), schedule]);
  if (featured) return <NextEventPass event={featured} now={now} />;

  return (
    <div className={styles.featureCopy}>
      <span className={styles.featureLabel}>
        <GraduationCap size={19} aria-hidden="true" />
        {course ? t('En progreso') : t('Aprendizaje')}
      </span>
      <h2>{course?.title ?? t('Aprendé a tu ritmo')}</h2>
      {!course && <p>{t('Explorá cursos, rutas de aprendizaje y talleres.')}</p>}
      <div className={styles.actions}>
        <Button asChild>
          <Link href={course?.href ?? '/dashboard/courses?tab=marketplace'}>
            {course ? t('Retomar curso') : t('Explorar catálogo')}
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

async function Activity({
  member,
  registrations,
}: {
  member: Member;
  registrations: Promise<Awaited<ReturnType<typeof activeRegistrations>> | null>;
}) {
  const [{ t, language }, active, attended, projects, saved] = await Promise.all([
    getI18n(),
    registrations,
    member.client
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('member_id', member.user.id)
      .eq('status', 'confirmed')
      .not('attended_at', 'is', null),
    member.client
      .from('projects')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', member.user.id),
    savedResources(),
  ]);
  const number = new Intl.NumberFormat(languageTags[language]);
  const metrics = [
    {
      icon: Ticket,
      label: t('Inscripciones activas'),
      value: active?.count ?? null,
      href: '/dashboard/events',
    },
    {
      icon: CalendarCheck,
      label: t('Asistencias registradas'),
      value: attended.error ? null : attended.count,
      href: attended.count ? '/dashboard/events#event-history' : '/dashboard/events',
    },
    {
      icon: Bookmark,
      label: t('Recursos guardados'),
      value: saved.status === 'available' ? saved.ids.length : null,
      href: '/dashboard/resources',
    },
    {
      icon: FolderGit2,
      label: t('Proyectos propios'),
      value: projects.error ? null : projects.count,
      href: '/dashboard/projects',
    },
  ];

  if (metrics.every(({ value }) => value === 0)) return null;
  return (
    <>
      <ul className={styles.activity} aria-label={t('Mi actividad')} role="list">
        {metrics.map(({ icon: Icon, label, value, href }) => (
          <li key={label}>
            <Link href={href} className={styles.metric}>
              <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
              <strong>
                {value === null ? (
                  <>
                    <span aria-hidden="true">—</span>
                    <span className="sr-only">{t('No disponible')}</span>
                  </>
                ) : (
                  number.format(value)
                )}
              </strong>
              <span>{label}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!active && (
        <p className={styles.notice} role="status">
          {t('No pudimos cargar tus inscripciones.')}{' '}
          <Link href="/dashboard/events">{t('Mis inscripciones')}</Link>
        </p>
      )}
    </>
  );
}

async function Agenda({ schedule, now }: { schedule: Promise<Schedule>; now: number }) {
  const [{ t, language }, { featured, agenda }] = await Promise.all([getI18n(), schedule]);
  const locale = languageTags[language];

  return (
    <section aria-labelledby="campus-agenda">
      <div className={styles.sectionBar}>
        <h2 id="campus-agenda">{featured ? t('Más encuentros') : t('Próximos encuentros')}</h2>
        {agenda?.length !== 0 && <Link href={agendaHref}>{t('Ver agenda')}</Link>}
      </div>
      {!agenda?.length ? (
        <div className={styles.empty}>
          <CalendarDays size={21} aria-hidden="true" />
          <div>
            <p>
              {!agenda
                ? t('No pudimos cargar la agenda.')
                : featured
                  ? t('Todavía no hay otras fechas publicadas.')
                  : t('Todavía no hay encuentros programados.')}
            </p>
            {agenda && (
              <Link href="/dashboard/settings?tab=cuenta#novedades">
                <Bell size={15} aria-hidden="true" /> {t('Configurar avisos')}
              </Link>
            )}
          </div>
        </div>
      ) : (
        <ul className={styles.list} role="list">
          {agenda.map((event) => {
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
            const place = event.modality === 'online' ? t('Online') : event.venues?.name;
            return (
              <li key={event.id}>
                <Link href={`/events/${event.slug}`} className={styles.row}>
                  <span className={styles.dateTile} aria-hidden="true">
                    <strong>{date.find(({ type }) => type === 'day')?.value}</strong>
                    <span>{date.find(({ type }) => type === 'month')?.value.replace('.', '')}</span>
                  </span>
                  <span className={styles.detail}>
                    <strong>{event.title}</strong>
                    <span>
                      <time dateTime={event.starts_at}>
                        <span aria-hidden="true">
                          {start.getTime() <= now ? t('En curso') : time}
                        </span>
                        <span className="sr-only">
                          {eventDate(event.starts_at, event.time_zone, locale)}
                        </span>
                      </time>
                      {place && <span className={styles.place}>{place}</span>}
                    </span>
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
