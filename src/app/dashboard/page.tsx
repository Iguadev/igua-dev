import { Suspense } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  FolderGit2,
  GraduationCap,
} from 'lucide-react';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { requireMember } from '@/features/auth/guards';
import { nextRegisteredEvent } from '@/features/events/next-registered-event';
import { events } from '@/lib/data';
import { eventDate } from '@/lib/utils';
import { CampusBanner } from './campus-banner';
import { CampusCourseList } from './campus-course-list';
import { initialCourseEnrollments, recentCampusCourses } from './campus-courses';
import { NextEventPass } from './next-event-pass';
import styles from './campus-overview.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: { absolute: `${t('Mi espacio')} | IGUA.DEV` },
    description: t('Consultá tus cursos, encuentros y proyectos desde tu espacio en IGUA.DEV.'),
  };
}

export default async function Dashboard() {
  const [{ t, language }, member] = await Promise.all([getI18n(), requireMember()]);
  const [registrations, projects, nextEvent] = await Promise.all([
    member.client
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('member_id', member.user.id)
      .neq('status', 'cancelled'),
    member.client
      .from('projects')
      .select('id', { count: 'exact', head: true })
      .eq('owner_id', member.user.id),
    nextRegisteredEvent().catch(() => 'unavailable' as const),
  ]);
  if (registrations.error || projects.error) throw new Error('Could not load dashboard');

  const number = new Intl.NumberFormat(languageTags[language]);
  const recentCourses = recentCampusCourses(initialCourseEnrollments);
  const activity = [
    {
      icon: CalendarDays,
      label: t('Inscripciones activas'),
      value: registrations.count ?? 0,
      href: '/dashboard/events',
    },
    {
      icon: FolderGit2,
      label: t('Proyectos propios'),
      value: projects.count ?? 0,
      href: '/dashboard/projects',
    },
  ];

  return (
    <div className={styles.overview}>
      <CampusBanner
        section="overview"
        title={t('Mi espacio')}
        description={t('Seguí tus cursos y encontrá tu próximo encuentro.')}
      >
        <Button asChild>
          <Link href="/dashboard/courses?tab=marketplace">
            {t('Explorar cursos')}
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Link>
        </Button>
      </CampusBanner>

      <NextEventPass event={nextEvent} />

      <div className={styles.columns}>
        <div className={styles.column}>
          <section aria-labelledby="campus-courses">
            <div className={styles.sectionBar}>
              <h2 className={styles.sectionHeading} id="campus-courses">
                {t('Mis cursos')}
              </h2>
              <Link href="/dashboard/courses" className={styles.sectionLink}>
                {t('Ver mis cursos')}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            {recentCourses.length ? (
              <CampusCourseList courses={recentCourses} />
            ) : (
              <Card className={styles.panel}>
                <CardContent className={styles.agendaMessage}>
                  <span className={styles.agendaIcon}>
                    <GraduationCap size={21} aria-hidden="true" />
                  </span>
                  <div>
                    <h3>{t('Todavía no estás haciendo ningún curso.')}</h3>
                    <p>{t('Cuando empieces un curso, lo vas a encontrar acá.')}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </section>

          <section aria-labelledby="campus-activity">
            <h2 className={styles.sectionHeading} id="campus-activity">
              {t('Tu actividad')}
            </h2>
            <Card className={styles.panel}>
              <dl className={styles.activity}>
                {activity.map(({ icon: Icon, label, value, href }) => (
                  <div key={href} className={styles.metric}>
                    <dt>
                      <Link href={href} className={styles.metricLink}>
                        <Icon size={18} aria-hidden="true" />
                        <span>{label}</span>
                      </Link>
                    </dt>
                    <dd>
                      <span>{number.format(value)}</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>
          </section>

          <section aria-labelledby="campus-agenda">
            <div className={styles.sectionBar}>
              <h2 className={styles.sectionHeading} id="campus-agenda">
                {t('Próximos encuentros')}
              </h2>
              <Link href="/dashboard/events?tab=agenda" className={styles.sectionLink}>
                {t('Ver agenda')}
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <Card className={styles.panel}>
              <Suspense
                fallback={
                  <CardContent
                    className={styles.agendaMessage}
                    role="status"
                    aria-label={t('Cargando eventos…')}
                  >
                    <Skeleton className="size-10" />
                    <div className="grid gap-2">
                      <Skeleton className="h-5 w-36 max-w-full" />
                      <Skeleton className="h-4 w-56 max-w-full" />
                    </div>
                  </CardContent>
                }
              >
                <Agenda />
              </Suspense>
            </Card>
          </section>
        </div>

        <section className={styles.community} aria-labelledby="campus-community">
          <h2 className={styles.sectionHeading} id="campus-community">
            {t('Comunidad')}
          </h2>
          <Card className={styles.communityCard}>
            <Link href="/members" className={styles.communityLink}>
              <figure className={styles.map} itemScope itemType="https://schema.org/ImageObject">
                <meta
                  itemProp="creditText"
                  content="Contains modified Copernicus Sentinel data 2026"
                />
                <Image
                  src="/triple-frontera.webp"
                  alt=""
                  width={1280}
                  height={1060}
                  sizes="(max-width: 47rem) calc(100vw - 2rem), (max-width: 71rem) 46vw, 360px"
                />
              </figure>
              <span className={styles.communityLabel}>
                {t('Directorio de miembros')}
                <ArrowUpRight size={19} aria-hidden="true" />
              </span>
            </Link>
          </Card>
          <Link href="/recursos" className={styles.resourcesLink}>
            <BookOpen size={19} aria-hidden="true" />
            <span>{t('Recursos para aprender')}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}

async function Agenda() {
  const { t, language } = await getI18n();
  const all = await events().catch(() => null);
  const now = Date.now();
  const upcoming = all
    ?.filter((event) => event.status === 'published' && new Date(event.ends_at).getTime() > now)
    .slice(0, 2);

  if (!upcoming?.length) {
    return (
      <CardContent className={styles.agendaMessage}>
        <span className={styles.agendaIcon}>
          <CalendarDays size={20} aria-hidden="true" />
        </span>
        <div>
          <h3>
            {all ? t('Todavía no hay encuentros programados.') : t('No pudimos cargar la agenda.')}
          </h3>
          {all && <p>{t('Cuando se publique el próximo, lo vas a encontrar acá.')}</p>}
        </div>
      </CardContent>
    );
  }

  return (
    <ul className={styles.agendaList}>
      {upcoming.map((event) => (
        <li key={event.id}>
          <Link href={`/events/${event.slug}`} className={styles.agendaLink}>
            <span className={styles.agendaIcon}>
              <CalendarDays size={20} aria-hidden="true" />
            </span>
            <span>
              <strong>{event.title}</strong>
              <time dateTime={event.starts_at}>
                {eventDate(event.starts_at, event.time_zone, languageTags[language])}
              </time>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
