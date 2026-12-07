import { cache, type ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight, MapPin, Ticket, Video } from 'lucide-react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ActionForm } from '@/components/action-form';
import { Symbol } from '@/components/brand';
import { EventAgenda, EventRecap } from '@/components/event-agenda-recap';
import { EventAttendees, EventOrganizers } from '@/components/event-public-details';
import { EventStartCountdown } from '@/components/event-start-countdown';
import { JsonLd } from '@/components/json-ld';
import Link from '@/components/localized-link';
import { PublicEventActions } from '@/components/public-event-actions';
import { PublicPageMotion } from '@/components/public-page-motion';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { eventOnlineUrl, publicEventOrganizers } from '@/features/admin/event-access';
import { memberDestination } from '@/features/auth/destination';
import { identity } from '@/features/auth/guards';
import { registrationAction } from '@/features/events/actions';
import { eventEditorial } from '@/features/events/editorial';
import { archivedEvent } from '@/features/events/public-archive';
import { confirmedAttendanceCount } from '@/features/events/public-attendance';
import type { Event } from '@/lib/data';
import { siteUrl } from '@/lib/env';
import { languagePath, languageTags, pick } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventEntities, localizeMetadata } from '@/lib/seo';
import { db } from '@/lib/supabase/server';
import { eventDate } from '@/lib/utils';
import styles from './event-detail.module.css';

const findEvent = cache(async (slug: string) => {
  const client = await db();
  if (!client) return null;
  const { data, error } = await client
    .from('events')
    .select('*, venues(name,address,map_url)')
    .eq('slug', slug)
    .neq('status', 'draft')
    .maybeSingle();
  if (error) throw new Error('Could not load event');
  return data as Event | null;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const [{ t, language }, { slug }] = await Promise.all([getI18n(), params]);
  const event = await findEvent(slug);
  const archived = !event && archivedEvent(slug);
  return localizeMetadata(
    {
      title: event?.title ?? (archived ? archived.title : t('Evento no encontrado')),
      description: event?.description.slice(0, 160),
      alternates: { canonical: '/events/' + slug },
      ...(event || archived ? {} : { robots: { index: false, follow: true } }),
    },
    language,
  );
}

function EventDetailLayout({
  cover,
  backLabel,
  backHref = '/events',
  lead,
  people,
  children,
}: {
  cover?: string;
  backLabel: string;
  backHref?: string;
  lead: ReactNode;
  people?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={'container page-content ' + styles.content}>
      <div className={styles.frame}>
        <Link className={styles.back} href={backHref}>
          <ArrowLeft size={16} aria-hidden="true" />
          {backLabel}
        </Link>
        <article className={styles.layout}>
          <div className={styles.cover} data-scroll-motion>
            {cover ? (
              <Image
                src={cover}
                alt=""
                fill
                sizes="(max-width: 28rem) 90vw, (max-width: 52rem) 25rem, 21rem"
                unoptimized={process.env.NODE_ENV === 'development'}
              />
            ) : (
              <Symbol className={styles.coverMark} />
            )}
          </div>
          <div className={styles.lead}>{lead}</div>
          {people && <aside className={styles.people}>{people}</aside>}
          {children && <div className={styles.details}>{children}</div>}
        </article>
      </div>
    </div>
  );
}

function EventSchedule({
  startsAt,
  endsAt,
  timeZone,
  locale,
  children,
}: {
  startsAt: string;
  endsAt: string;
  timeZone: string;
  locale: string;
  children?: ReactNode;
}) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const day = new Intl.DateTimeFormat(locale, {
    dateStyle: 'full',
    timeZone,
  });
  const time = new Intl.DateTimeFormat(locale, { timeStyle: 'short', timeZone });
  const offset = new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: 'shortOffset' })
    .formatToParts(start)
    .find(({ type }) => type === 'timeZoneName')?.value;
  const sameDay = day.format(start) === day.format(end);

  return (
    <div className={styles.fact}>
      <div className={styles.dateTile} aria-hidden="true">
        <span>{new Intl.DateTimeFormat(locale, { month: 'short', timeZone }).format(start)}</span>
        <strong>
          {new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone }).format(start)}
        </strong>
      </div>
      <div className={styles.factCopy}>
        <time className={styles.date} dateTime={startsAt}>
          {day.format(start)}
        </time>
        <p className={styles.hours}>
          <time dateTime={startsAt}>{time.format(start)}</time>
          {' – '}
          <time dateTime={endsAt}>
            {sameDay ? time.format(end) : eventDate(endsAt, timeZone, locale)}
          </time>
          {offset && <span className={styles.offset}>{offset}</span>}
        </p>
        {children}
      </div>
    </div>
  );
}

function EventLocation({
  label,
  online,
  children,
}: {
  label: string;
  online?: boolean;
  children?: ReactNode;
}) {
  const Icon = online ? Video : MapPin;
  return (
    <div className={styles.fact}>
      <span className={styles.factIcon}>
        <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className={styles.factCopy}>
        <strong>{label}</strong>
        {children && <div className={styles.venue}>{children}</div>}
      </div>
    </div>
  );
}

export default async function EventDetail({ params }: { params: Promise<{ slug: string }> }) {
  const [{ t, language }, { slug }, member] = await Promise.all([getI18n(), params, identity()]);
  const locale = languageTags[language];
  const eventPath = languagePath(language, '/events/' + slug);
  const eventUrl = new URL(eventPath, siteUrl).href;
  const event = await findEvent(slug);
  if (!event) {
    const archived = archivedEvent(slug);
    if (!archived) notFound();
    return (
      <PublicPageMotion className={styles.detail}>
        <EventDetailLayout
          cover={archived.cover}
          backLabel={t('Encuentros anteriores')}
          backHref="/events?view=past"
          lead={
            <>
              <header className={styles.heading}>
                <StatusBadge>{t('Finalizado')}</StatusBadge>
                <h1>{archived.title}</h1>
              </header>
              <div className={styles.facts}>
                <EventSchedule
                  startsAt={archived.starts_at}
                  endsAt={archived.ends_at}
                  timeZone={archived.time_zone}
                  locale={locale}
                />
                <EventLocation label={t('Presencial')}>{archived.venue}</EventLocation>
              </div>
              <PublicEventActions
                title={archived.title}
                eventUrl={eventUrl}
                startsAt={archived.starts_at}
                endsAt={archived.ends_at}
                showCalendar={false}
              />
            </>
          }
        />
      </PublicPageMotion>
    );
  }

  const now = Date.now();
  const startsAt = Date.parse(event.starts_at);
  const ended = event.status === 'completed' || now >= Date.parse(event.ends_at);
  const cancelled = event.status === 'cancelled';
  const active = event.status === 'published' && !ended;
  const upcoming = active && now < startsAt;
  const modality = event.modality ?? (event.venues ? 'in_person' : null);
  const client = member?.client ?? (await db());
  const [
    registrationResult,
    speakersResult,
    coverResult,
    availabilityResult,
    organizers,
    onlineUrl,
    editorial,
  ] = await Promise.all([
    member
      ? member.client
          .from('event_registrations')
          .select('status')
          .eq('event_id', event.id)
          .eq('member_id', member.user.id)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    client
      ? client.from('event_speakers').select('id,display_name,bio').eq('event_id', event.id)
      : Promise.resolve({ data: null, error: null }),
    event.cover_path && client
      ? client.storage.from('covers').createSignedUrl(event.cover_path, 3600)
      : Promise.resolve({ data: null }),
    active && client
      ? client.rpc('event_availability', { p_event: event.id })
      : Promise.resolve({ data: null }),
    publicEventOrganizers(event.id),
    member && active && (modality === 'online' || modality === 'hybrid')
      ? eventOnlineUrl(event.id)
      : Promise.resolve(null),
    eventEditorial(event.id),
  ]);

  if (speakersResult.error) throw new Error('Could not load speakers');
  const speakers = speakersResult.data ?? [];
  const cover = coverResult.data?.signedUrl;
  const confirmed = confirmedAttendanceCount(event.capacity, availabilityResult.data);
  const number = new Intl.NumberFormat(locale);
  const open =
    upcoming &&
    event.registration_status === 'open' &&
    (!event.registration_opens_at || now >= Date.parse(event.registration_opens_at)) &&
    (!event.registration_closes_at || now < Date.parse(event.registration_closes_at));
  const registration = registrationResult.data?.status;
  const registered = registration === 'confirmed' || registration === 'waitlisted';
  const waitlist = open && confirmed !== null && confirmed === event.capacity;
  const canRegister = open && !registered && !registrationResult.error;
  const registrationLabel = cancelled
    ? t('Evento cancelado')
    : ended
      ? t('Finalizado')
      : registrationResult.error
        ? t('No pudimos cargar tus inscripciones.')
        : registration === 'confirmed'
          ? t('Tu inscripción está confirmada.')
          : registration === 'waitlisted'
            ? t('Estás en lista de espera.')
            : waitlist
              ? t('Lista de espera')
              : open
                ? t('Inscripciones abiertas')
                : t('Inscripciones cerradas');
  const registrationHref = member
    ? memberDestination(language, eventPath, false)
    : '/login?next=' + encodeURIComponent(eventPath);
  const showAttendees = upcoming && confirmed !== null;
  const canShowRecap = event.status === 'completed' || (event.status === 'published' && ended);
  const venue = modality === 'online' ? null : event.venues;
  const locationLabel = {
    in_person: t('Presencial'),
    online: t('Online'),
    hybrid: t('Presencial y online'),
  };

  return (
    <PublicPageMotion className={styles.detail}>
      <JsonLd data={eventEntities(language, event, cover, organizers)} />
      <EventDetailLayout
        cover={cover}
        backLabel={t('Volver a eventos')}
        backHref={ended ? '/events?view=past' : '/events'}
        lead={
          <>
            <header className={styles.heading}>
              {event.category && <p className={styles.category}>{event.category}</p>}
              <h1>{event.title}</h1>
            </header>
            <div className={styles.facts}>
              <EventSchedule
                startsAt={event.starts_at}
                endsAt={event.ends_at}
                timeZone={event.time_zone}
                locale={locale}
              >
                {active && (
                  <EventStartCountdown
                    startsAt={event.starts_at}
                    endsAt={event.ends_at}
                    serverNow={now}
                  />
                )}
              </EventSchedule>
              <EventLocation
                label={modality ? locationLabel[modality] : t('Modalidad a confirmar')}
                online={modality === 'online'}
              >
                {venue ? (
                  <a href="#ubicacion-del-evento" className={styles.venueLink}>
                    {venue.name}
                  </a>
                ) : modality && modality !== 'online' ? (
                  t('Lugar a confirmar')
                ) : null}
              </EventLocation>
            </div>
            <section
              className={styles.registration}
              id="inscripcion-evento"
              aria-label={t('Inscripción')}
              tabIndex={-1}
            >
              <div className={styles.registrationSummary}>
                <span className={styles.factIcon}>
                  <Ticket size={19} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className={styles.registrationCopy}>
                  <h2>{registrationLabel}</h2>
                  {open && confirmed !== null && !registered && (
                    <p className={styles.capacity}>
                      {t('Cupos disponibles')} · {number.format(event.capacity - confirmed)}/
                      {number.format(event.capacity)}
                    </p>
                  )}
                </div>
              </div>
              {canRegister &&
                (member?.profile?.onboarded ? (
                  <ActionForm
                    action={registrationAction}
                    submit={waitlist ? t('Sumarme a la lista de espera') : t('Inscribirme')}
                  >
                    <input type="hidden" name="event_id" value={event.id} />
                  </ActionForm>
                ) : (
                  <Button asChild>
                    <Link href={registrationHref}>
                      {member ? t('Completar mi perfil') : t('Ingresar para inscribirme')}
                    </Link>
                  </Button>
                ))}
              {onlineUrl && (
                <Button variant={canRegister ? 'secondary' : 'default'} asChild>
                  <a href={onlineUrl} target="_blank" rel="noopener noreferrer">
                    {t('Entrar al evento online')}
                  </a>
                </Button>
              )}
            </section>
            <div className={styles.eventActions}>
              <PublicEventActions
                title={event.title}
                eventUrl={eventUrl}
                startsAt={event.starts_at}
                endsAt={event.ends_at}
                location={modality === 'online' ? t('Online') : venue?.name}
                showCalendar={active}
              />
              {registered && upcoming && !registrationResult.error && (
                <ActionForm
                  action={registrationAction}
                  submit={t('Cancelar mi inscripción')}
                  className={styles.cancellation}
                  danger
                >
                  <input type="hidden" name="event_id" value={event.id} />
                  <input type="hidden" name="intent" value="cancel" />
                </ActionForm>
              )}
            </div>
          </>
        }
        people={
          organizers.length > 0 || showAttendees ? (
            <>
              <EventOrganizers organizers={organizers} compact />
              {showAttendees && <EventAttendees count={confirmed} />}
            </>
          ) : null
        }
      >
        <section className={styles.about} aria-labelledby="about-event">
          <h2 id="about-event">{t('Acerca del evento')}</h2>
          {language !== 'es' && (
            <p className="notice">
              {pick(language, {
                es: '',
                pt: 'Os detalhes do evento são informados pelos organizadores no idioma original.',
                en: 'Event details are provided by the organizers in their original language.',
              })}
            </p>
          )}
          <p className={styles.description}>{event.description}</p>
        </section>
        {venue && (
          <section
            className={styles.location}
            id="ubicacion-del-evento"
            aria-labelledby="event-location-title"
            tabIndex={-1}
          >
            <h2 id="event-location-title">{t('Ubicación')}</h2>
            <div className={styles.locationRow}>
              <span className={styles.factIcon}>
                <MapPin size={19} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className={styles.locationText}>
                <strong>{venue.name}</strong>
                {venue.address && <address>{venue.address}</address>}
              </div>
              {venue.map_url && (
                <Button variant="outline" asChild>
                  <a href={venue.map_url} target="_blank" rel="noopener noreferrer">
                    {t('Cómo llegar')}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </Button>
              )}
            </div>
          </section>
        )}
        <EventAgenda items={editorial.agenda} timeZone={event.time_zone} />
        {speakers.length > 0 && (
          <section className={styles.speakers} aria-labelledby="event-speakers">
            <h2 id="event-speakers">{t('Quiénes comparten.')}</h2>
            <ul role="list">
              {speakers.map(({ id, display_name, bio }) => (
                <li key={id}>
                  <h3>{display_name}</h3>
                  {bio && <p>{bio}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
        <EventRecap
          recap={event.recap}
          photos={canShowRecap ? editorial.photos : []}
          video={canShowRecap ? editorial.video : null}
        />
      </EventDetailLayout>
    </PublicPageMotion>
  );
}
