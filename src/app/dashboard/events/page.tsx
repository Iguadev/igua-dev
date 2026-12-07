import { ArrowUpRight, CalendarDays, Check, Clock3, MapPin, Video } from 'lucide-react';
import { Suspense } from 'react';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FeedbackState } from '@/components/ui/feedback-state';
import { requireMember } from '@/features/auth/guards';
import { events, type Event } from '@/lib/data';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';
import { CampusBanner } from '../campus-banner';
import { CampusViews } from '../campus-views';
import styles from './events.module.css';

export async function generateMetadata() {
  const { t } = await getI18n();
  return {
    title: { absolute: `${t('Mis eventos')} | IGUA.DEV` },
    description: t('Revisá tus inscripciones y la agenda de encuentros de IGUA.DEV.'),
  };
}

const eventsHref = '/dashboard/events';
const agendaHref = `${eventsHref}?tab=agenda`;

const registrationTones = {
  confirmed: 'success',
  waitlisted: 'warning',
  cancelled: 'neutral',
} as const;

type RegistrationStatus = keyof typeof registrationTones;
type EventSummary = Pick<
  Event,
  'title' | 'slug' | 'starts_at' | 'ends_at' | 'time_zone' | 'status' | 'modality'
> & {
  venues: Pick<NonNullable<Event['venues']>, 'name'> | null;
};
type Registration = {
  id: string;
  status: RegistrationStatus;
  attended_at: string | null;
  events: EventSummary | null;
};
type EventRow = {
  id: string;
  event: EventSummary | null;
  registration?: RegistrationStatus;
  attendedAt?: string | null;
};

export default async function MyEvents({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const [{ t }, { tab }] = await Promise.all([getI18n(), searchParams]);
  const current = tab === 'agenda' ? 'agenda' : 'mine';
  const items = [
    { id: 'mine', label: t('Mis inscripciones'), href: eventsHref },
    { id: 'agenda', label: t('Agenda'), href: agendaHref },
  ];

  return (
    <>
      <CampusBanner section="events" title={t('Mis eventos')} />
      <CampusViews label={t('Mis eventos')} current={current} items={items}>
        <Suspense
          key={current}
          fallback={
            <div className="min-h-32 rounded-panel border border-border bg-card" role="status">
              <span className="sr-only">{t('Cargando…')}</span>
            </div>
          }
        >
          {current === 'agenda' ? <UpcomingAgenda /> : <Registrations />}
        </Suspense>
      </CampusViews>
    </>
  );
}

async function Registrations() {
  const [{ t, language }, member] = await Promise.all([getI18n(), requireMember()]);
  const { data, error } = await member.client
    .from('event_registrations')
    .select(
      'id,status,attended_at,events(title,slug,starts_at,ends_at,time_zone,status,modality,venues(name))',
    )
    .eq('member_id', member.user.id)
    .order('created_at', { ascending: false })
    .overrideTypes<Registration[], { merge: false }>();

  const upcoming: (EventRow & { event: EventSummary })[] = [];
  const history: EventRow[] = [];
  const now = Date.now();
  for (const { id, events: event, status, attended_at: attendedAt } of data ?? []) {
    const row = { id: `registration-${id}`, event, registration: status, attendedAt };
    if (
      !attendedAt &&
      status !== 'cancelled' &&
      event?.status === 'published' &&
      Date.parse(event.ends_at) > now
    ) {
      upcoming.push({ ...row, event });
    } else {
      history.push(row);
    }
  }
  upcoming.sort((a, b) => Date.parse(a.event.starts_at) - Date.parse(b.event.starts_at));

  return (
    <section className={styles.section} aria-labelledby="campus-event-registrations">
      <h2 id="campus-event-registrations">{t('Inscripciones')}</h2>
      {error ? (
        <FeedbackState
          variant="error"
          title={t('No pudimos cargar tus inscripciones.')}
          description={t('Revisá tu conexión e intentá de nuevo en un momento.')}
          action={
            <Button variant="outline" asChild>
              <a href={languagePath(language, eventsHref)}>{t('Volver a intentar')}</a>
            </Button>
          }
        />
      ) : data.length ? (
        <div className={styles.groups}>
          {upcoming.length > 0 && (
            <section className={styles.group} aria-labelledby="upcoming-registrations">
              <h3 id="upcoming-registrations">{t('Próximos encuentros')}</h3>
              <EventRows rows={upcoming} />
            </section>
          )}
          {history.length > 0 && (
            <section
              id="event-history"
              className={styles.group}
              aria-labelledby="registration-history"
            >
              <h3 id="registration-history">{t('Historial de inscripciones')}</h3>
              <EventRows rows={history} historical />
            </section>
          )}
        </div>
      ) : (
        <FeedbackState
          variant="empty"
          title={t('Todavía no tenés inscripciones.')}
          description={t('Explorá la agenda para encontrar tu próximo encuentro.')}
          action={
            <Button asChild>
              <Link href={agendaHref}>{t('Ver agenda')}</Link>
            </Button>
          }
        />
      )}
    </section>
  );
}

async function UpcomingAgenda() {
  const [{ t, language }, all] = await Promise.all([getI18n(), events().catch(() => null)]);
  const now = Date.now();
  const upcoming = all?.filter(
    (event) => event.status === 'published' && Date.parse(event.ends_at) > now,
  );

  return (
    <section className={styles.section} aria-labelledby="campus-event-agenda">
      <h2 id="campus-event-agenda">{t('Próximos encuentros')}</h2>
      {!upcoming ? (
        <FeedbackState
          variant="error"
          title={t('No pudimos cargar la agenda.')}
          description={t('Revisá tu conexión e intentá de nuevo en un momento.')}
          action={
            <Button variant="outline" asChild>
              <a href={languagePath(language, agendaHref)}>{t('Volver a intentar')}</a>
            </Button>
          }
        />
      ) : upcoming.length ? (
        <EventRows rows={upcoming.map((event) => ({ id: `agenda-${event.id}`, event }))} />
      ) : (
        <FeedbackState
          variant="empty"
          title={t('Todavía no hay encuentros programados.')}
          description={t('Cuando se publique el próximo, lo vas a encontrar acá.')}
        />
      )}
    </section>
  );
}

async function EventRows({ rows, historical = false }: { rows: EventRow[]; historical?: boolean }) {
  const { t, language } = await getI18n();
  const statuses = {
    confirmed: t('Confirmada'),
    waitlisted: t('Lista de espera'),
    cancelled: t('Cancelada'),
  };

  return (
    <Card className={styles.listCard} data-historical={historical || undefined}>
      <ul className={styles.list} role="list">
        {rows.map(({ id, event, registration, attendedAt }) => (
          <li key={id} className={styles.row}>
            <span className={styles.icon}>
              <CalendarDays size={20} aria-hidden="true" />
            </span>
            <div className={styles.details}>
              <strong className={styles.title} id={`${id}-title`}>
                {event?.title ?? t('Evento no disponible')}
              </strong>
              {event && (
                <div className={styles.metadata}>
                  <time className={styles.venue} dateTime={event.starts_at}>
                    <Clock3 size={14} aria-hidden="true" />
                    {eventDate(event.starts_at, event.time_zone, languageTags[language])}
                  </time>
                  {(event.venues?.name ||
                    event.modality === 'online' ||
                    event.modality === 'hybrid') && (
                    <span className={styles.venue}>
                      {event.modality === 'online' ? (
                        <Video size={14} aria-hidden="true" />
                      ) : (
                        <MapPin size={14} aria-hidden="true" />
                      )}
                      <span>
                        {event.modality === 'online'
                          ? t('Online')
                          : event.modality === 'hybrid'
                            ? [event.venues?.name, t('Híbrido')].filter(Boolean).join(' · ')
                            : event.venues?.name}
                      </span>
                    </span>
                  )}
                </div>
              )}
              {(registration || event?.status === 'cancelled' || attendedAt) && (
                <div className={styles.badges}>
                  {registration && (
                    <StatusBadge tone={registrationTones[registration]}>
                      <span className="sr-only">{t('Inscripción')} </span>
                      {statuses[registration]}
                    </StatusBadge>
                  )}
                  {event?.status === 'cancelled' && registration !== 'cancelled' && (
                    <StatusBadge tone="destructive">
                      <span className="sr-only">{t('Encuentro')} </span>
                      {t('Cancelado')}
                    </StatusBadge>
                  )}
                  {attendedAt && (
                    <StatusBadge tone="success">
                      <Check aria-hidden="true" />
                      {t('Asistencia registrada')}
                    </StatusBadge>
                  )}
                </div>
              )}
            </div>
            {event && (
              <Link
                className={styles.action}
                href={`/events/${event.slug}`}
                aria-labelledby={`${id}-action ${id}-title`}
              >
                <span id={`${id}-action`}>{t('Ver encuentro')}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
