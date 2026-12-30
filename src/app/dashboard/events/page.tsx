import {
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  History,
  MapPin,
  Ticket,
  Video,
} from 'lucide-react';
import { Suspense } from 'react';
import { CalendarDownload } from '@/components/calendar-download';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FeedbackState } from '@/components/ui/feedback-state';
import { Skeleton } from '@/components/ui/skeleton';
import { requireMember } from '@/features/auth/guards';
import { events } from '@/lib/data';
import { siteUrl } from '@/lib/env';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { CampusViews } from '../campus-views';
import { NextEventPass } from '../next-event-pass';
import ui from '../campus-sections.module.css';
import { memberSchedule, upcomingAgenda, type Meeting, type Registration } from './schedule';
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

export default async function MyEvents({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const [{ t }, { tab }] = await Promise.all([getI18n(), searchParams]);
  const agenda = tab === 'agenda';
  return (
    <div className={ui.page}>
      <header className={ui.heading}>
        <h1>{t('Eventos')}</h1>
        <Button variant="outline" size="sm" asChild>
          <Link href="/events?view=past">
            <History size={16} aria-hidden="true" />
            {t('Encuentros anteriores')}
          </Link>
        </Button>
      </header>
      <CampusViews
        label={t('Mis eventos')}
        current={agenda ? 'agenda' : 'mine'}
        items={[
          { id: 'mine', label: t('Mis inscripciones'), href: eventsHref },
          { id: 'agenda', label: t('Agenda'), href: agendaHref },
        ]}
      >
        <Suspense
          key={agenda ? 'agenda' : 'mine'}
          fallback={
            <div role="status" className={ui.group}>
              <span className="sr-only">{t('Cargando eventos…')}</span>
              <Skeleton className="h-44 rounded-panel" />
              <Skeleton className="h-24 rounded-panel" />
            </div>
          }
        >
          <Schedule agenda={agenda} />
        </Suspense>
      </CampusViews>
    </div>
  );
}

async function registrations() {
  const { client, user } = await requireMember();
  const read = (columns: string) =>
    client
      .from('event_registrations')
      .select(
        `id,status,attended_at,events(id,title,slug,starts_at,ends_at,time_zone,status,venues(name)${columns})`,
      )
      .eq('member_id', user.id)
      .order('created_at', { ascending: false })
      .overrideTypes<Registration[], { merge: false }>();
  let result = await read(',modality');
  if (result.error?.code === '42703' && /\bmodality\b/.test(result.error.message)) {
    result = await read('');
  }
  return result.error ? null : result.data;
}

async function Schedule({ agenda }: { agenda: boolean }) {
  const [{ t, language }, mine, all] = await Promise.all([
    getI18n(),
    registrations(),
    agenda ? events().catch(() => null) : null,
  ]);
  const now = Date.now();
  const error = (
    <FeedbackState
      variant="error"
      title={
        agenda && !all
          ? t('No pudimos cargar la agenda.')
          : t('No pudimos cargar tus inscripciones.')
      }
      description={t('Revisá tu conexión e intentá de nuevo en un momento.')}
      action={
        <Button variant="outline" asChild>
          <a href={languagePath(language, agenda ? agendaHref : eventsHref)}>
            {t('Volver a intentar')}
          </a>
        </Button>
      }
    />
  );

  if (agenda) {
    if (!all) return error;
    const rows = upcomingAgenda(all, mine ?? [], now);
    return (
      <section className={ui.group} aria-labelledby="agenda-heading">
        <h2 className={ui.title} id="agenda-heading">
          {t('Próximos encuentros')}
        </h2>
        {!mine && error}
        {rows.length ? (
          <EventRows rows={rows} now={now} />
        ) : (
          <div className={ui.notice}>
            <CalendarDays size={26} aria-hidden="true" />
            <div>
              <h3 className={ui.title}>{t('Todavía no hay encuentros programados.')}</h3>
              <p>{t('Cuando se publique el próximo, lo vas a encontrar acá.')}</p>
            </div>
          </div>
        )}
      </section>
    );
  }

  if (!mine) return error;
  const { upcoming, history } = memberSchedule(mine, now);
  const [first, ...later] = upcoming;
  return (
    <div className={ui.sections}>
      {first ? (
        <section className={styles.ticket} aria-labelledby="next-event-title">
          <NextEventPass
            event={{
              ...first.events,
              venue: first.events.venues?.name ?? null,
              registrationStatus: first.status,
            }}
            now={now}
          />
          <DateStamp event={first.events} locale={languageTags[language]} large />
        </section>
      ) : (
        <section className={ui.notice}>
          <Ticket size={26} aria-hidden="true" />
          <div>
            <h2 className={ui.title}>
              {history.length
                ? t('No tenés inscripciones activas.')
                : t('Todavía no tenés inscripciones.')}
            </h2>
            <p>{t('Explorá la agenda para encontrar tu próximo encuentro.')}</p>
          </div>
          <Button asChild>
            <Link href={agendaHref}>
              <CalendarDays size={17} aria-hidden="true" />
              {t('Ver agenda')}
            </Link>
          </Button>
        </section>
      )}
      {later.length > 0 && (
        <section className={ui.group} aria-labelledby="later-heading">
          <h2 className={ui.title} id="later-heading">
            {t('Otros encuentros')}
          </h2>
          <EventRows rows={later} now={now} />
        </section>
      )}
      {!first && (
        <Suspense fallback={null}>
          <Suggestions registrations={mine} now={now} />
        </Suspense>
      )}
      {history.length > 0 && (
        <section id="event-history" className={ui.group} aria-labelledby="history-heading">
          <h2 className={ui.title} id="history-heading">
            {t('Historial de inscripciones')}
          </h2>
          <EventRows rows={history} historical now={now} />
        </section>
      )}
    </div>
  );
}

async function Suggestions({ registrations, now }: { registrations: Registration[]; now: number }) {
  const [{ t }, all] = await Promise.all([getI18n(), events().catch(() => null)]);
  if (!all) return null;
  const known = new Set(registrations.map(({ events }) => events?.id));
  const rows = upcomingAgenda(all, [], now)
    .filter(({ events }) => Date.parse(events.starts_at) > now && !known.has(events.id))
    .slice(0, 3);
  if (!rows.length) return null;
  return (
    <section className={ui.group} aria-labelledby="suggestions-heading">
      <h2 className={ui.title} id="suggestions-heading">
        {t('Próximos encuentros')}
      </h2>
      <EventRows rows={rows} now={now} />
    </section>
  );
}

function DateStamp({
  event,
  locale,
  large = false,
}: {
  event: Meeting;
  locale: string;
  large?: boolean;
}) {
  const start = new Date(event.starts_at);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: event.time_zone }).format(start);
  return (
    <span className={large ? styles.stub : styles.date} aria-hidden="true">
      {large && <span>{format({ weekday: 'long' })}</span>}
      <strong>{format({ day: '2-digit' })}</strong>
      <span>{format({ month: large ? 'long' : 'short' }).replace(/\.$/, '')}</span>
    </span>
  );
}

type Row = Pick<Registration, 'id' | 'events'> &
  Partial<Pick<Registration, 'status' | 'attended_at'>>;

async function EventRows({
  rows,
  now,
  historical = false,
}: {
  rows: Row[];
  now: number;
  historical?: boolean;
}) {
  const { t, language } = await getI18n();
  const locale = languageTags[language];
  return (
    <ul role="list" className={ui.list} data-history={historical || undefined}>
      {rows.map(({ id, events: event, status, attended_at }) => {
        const cancelled = event?.status === 'cancelled';
        const registered =
          !historical && !attended_at && (status === 'confirmed' || status === 'waitlisted');
        const started = event && Date.parse(event.starts_at) <= now;
        const online = event?.modality === 'online';
        const location = online ? t('Online') : event?.venues?.name;
        const href = event && `/events/${event.slug}`;
        return (
          <li key={id} className={styles.row}>
            {event ? (
              <DateStamp event={event} locale={locale} />
            ) : (
              <span className={styles.date}>
                <CalendarDays size={20} aria-hidden="true" />
              </span>
            )}
            <div className={styles.details}>
              <h3 id={`event-${id}`}>{event?.title ?? t('Evento no disponible')}</h3>
              {event && (
                <div className={styles.meta}>
                  <time dateTime={event.starts_at}>
                    <Clock3 size={15} aria-hidden="true" />
                    <span>
                      {new Date(event.starts_at).toLocaleDateString(locale, {
                        dateStyle: 'medium',
                        timeZone: event.time_zone,
                      })}{' '}
                      <span className="whitespace-nowrap">
                        {new Date(event.starts_at).toLocaleTimeString(locale, {
                          timeStyle: 'short',
                          timeZone: event.time_zone,
                        })}
                      </span>
                    </span>
                  </time>
                  {(!historical || location || event.modality) && (
                    <span>
                      {online ? (
                        <Video size={15} aria-hidden="true" />
                      ) : (
                        <MapPin size={15} aria-hidden="true" />
                      )}
                      <span>
                        {event.modality === 'hybrid'
                          ? [location, t('Híbrido')].filter(Boolean).join(' · ')
                          : (location ?? (historical ? t('Presencial') : t('Lugar a confirmar')))}
                      </span>
                    </span>
                  )}
                </div>
              )}
              <div className={styles.badges}>
                {attended_at ? (
                  <StatusBadge tone="success">
                    <Check aria-hidden="true" />
                    {t('Asistencia registrada')}
                  </StatusBadge>
                ) : cancelled ? (
                  <StatusBadge tone="destructive">{t('Evento cancelado')}</StatusBadge>
                ) : status === 'cancelled' ? (
                  <StatusBadge>{t('Inscripción cancelada')}</StatusBadge>
                ) : status === 'confirmed' ? (
                  <StatusBadge tone={historical ? 'neutral' : 'success'}>
                    {t('Inscripción confirmada')}
                  </StatusBadge>
                ) : (
                  status === 'waitlisted' && (
                    <StatusBadge tone={historical ? 'neutral' : 'warning'}>
                      {t('Lista de espera')}
                    </StatusBadge>
                  )
                )}
                {!historical && started && <StatusBadge tone="info">{t('En curso')}</StatusBadge>}
              </div>
            </div>
            {event && href && (
              <div className={styles.rowActions}>
                <Link
                  className={ui.link}
                  href={registered ? `${href}#inscripcion-evento` : href}
                  aria-describedby={`event-${id}`}
                >
                  {registered ? t('Ver inscripción') : t('Ver encuentro')}
                  {registered ? (
                    <ChevronRight size={16} aria-hidden="true" />
                  ) : (
                    <ArrowUpRight size={16} aria-hidden="true" />
                  )}
                </Link>
                {registered && status === 'confirmed' && !started && (
                  <CalendarDownload
                    title={event.title}
                    startsAt={event.starts_at}
                    endsAt={event.ends_at}
                    eventUrl={new URL(languagePath(language, href), siteUrl).href}
                    location={location ?? undefined}
                  />
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
