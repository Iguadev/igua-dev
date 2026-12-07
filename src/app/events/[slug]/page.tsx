import { cache } from 'react';
import { getI18n } from '@/lib/i18n/server';
import { languagePath, languageTags, pick } from '@/lib/i18n/routing';
import { eventEntities, localizeMetadata } from '@/lib/seo';
import Link from '@/components/localized-link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { db } from '@/lib/supabase/server';
import { identity } from '@/features/auth/guards';
import { registrationAction } from '@/features/events/actions';
import { archivedEvent } from '@/features/events/public-archive';
import { eventOnlineUrl, publicEventOrganizers } from '@/features/admin/event-access';
import { ActionForm } from '@/components/action-form';
import { EventAgenda, EventRecap } from '@/components/event-agenda-recap';
import { EventOrganizers, EventVenue } from '@/components/event-public-details';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { JsonLd } from '@/components/json-ld';
import { PageIntro } from '@/components/sections';
import { PublicPageMotion } from '@/components/public-page-motion';
import { eventDate } from '@/lib/utils';
import type { Event } from '@/lib/data';
import { eventEditorial } from '@/features/events/editorial';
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
      alternates: { canonical: `/events/${slug}` },
      ...(event || archived ? {} : { robots: { index: false, follow: true } }),
    },
    language,
  );
}
export default async function EventDetail({ params }: { params: Promise<{ slug: string }> }) {
  const [{ t, language }, { slug }, member] = await Promise.all([getI18n(), params, identity()]);
  const event = await findEvent(slug);
  if (!event) {
    const archived = archivedEvent(slug);
    if (!archived) notFound();
    return (
      <PublicPageMotion className={`container page-content ${styles.content}`}>
        <PageIntro title={archived.title} />
        <div className="two-column">
          <div className={`${styles.cover} ${styles.squareCover}`} data-scroll-motion>
            <Image src={archived.cover} alt="" fill sizes="(max-width: 34rem) 100vw, 32rem" />
          </div>
          <aside className="info-panel">
            <StatusBadge>{t('Finalizado')}</StatusBadge>
            <dl>
              <dt>{t('Cuándo')}</dt>
              <dd>
                <time dateTime={archived.starts_at}>
                  {eventDate(archived.starts_at, archived.time_zone, languageTags[language])}
                </time>
              </dd>
              <dt>{t('Dónde')}</dt>
              <dd>{archived.venue}</dd>
            </dl>
            <Button variant="outline" asChild>
              <Link href="/events?view=past">{t('Encuentros anteriores')}</Link>
            </Button>
          </aside>
        </div>
      </PublicPageMotion>
    );
  }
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
      : Promise.resolve({ data: null }),
    client
      ? client.from('event_speakers').select('id,display_name,bio').eq('event_id', event.id)
      : Promise.resolve({
          data: [] as { id: string; display_name: string; bio: string }[],
          error: null,
        }),
    event.cover_path && client
      ? client.storage.from('covers').createSignedUrl(event.cover_path, 3600)
      : Promise.resolve({ data: null }),
    client
      ? client.rpc('event_availability', { p_event: event.id })
      : Promise.resolve({ data: null }),
    publicEventOrganizers(event.id),
    member &&
    event.status === 'published' &&
    (event.modality === 'online' || event.modality === 'hybrid')
      ? eventOnlineUrl(event.id)
      : Promise.resolve(null),
    eventEditorial(event.id),
  ]);
  const registration = registrationResult.data;
  const speakers = speakersResult.data;
  if ('error' in speakersResult && speakersResult.error) throw new Error('Could not load speakers');
  const cover = coverResult.data;
  const available = availabilityResult.data;
  const now = Date.now();
  const open =
    event.status === 'published' &&
    event.registration_status === 'open' &&
    now < Date.parse(event.starts_at) &&
    (!event.registration_opens_at || now >= Date.parse(event.registration_opens_at)) &&
    (!event.registration_closes_at || now < Date.parse(event.registration_closes_at));
  const registered = registration && registration.status !== 'cancelled';
  const inProgress = event.status === 'published' && now < Date.parse(event.ends_at);
  const state =
    registration?.status === 'confirmed'
      ? { label: t('Confirmada'), tone: 'success' as const }
      : registration?.status === 'waitlisted' || (open && available === 0)
        ? { label: t('Lista de espera'), tone: 'warning' as const }
        : open
          ? { label: t('Inscripciones abiertas'), tone: 'info' as const }
          : { label: t('Cerrada'), tone: 'neutral' as const };
  const canShowRecap =
    event.status === 'completed' || (event.status === 'published' && !inProgress);
  return (
    <PublicPageMotion className={styles.detail}>
      <JsonLd data={eventEntities(language, event, cover?.signedUrl, organizers)} />
      <div className={`container page-content ${styles.content}`}>
        <PageIntro title={event.title} />
        <div className="two-column">
          <div className="prose">
            {cover && (
              <div className={styles.cover} data-scroll-motion>
                <Image
                  src={cover.signedUrl}
                  unoptimized={process.env.NODE_ENV === 'development'}
                  alt=""
                  fill
                  sizes="(max-width: 600px) 90vw, 45vw"
                  style={{ objectFit: 'cover' }}
                />
              </div>
            )}
            {language !== 'es' && (
              <p className="notice">
                {pick(language, {
                  es: '',
                  pt: 'Os detalhes do evento são informados pelos organizadores no idioma original.',
                  en: 'Event details are provided by the organizers in their original language.',
                })}
              </p>
            )}
            <p>{event.description}</p>
            <EventAgenda items={editorial.agenda} timeZone={event.time_zone} />
            <EventOrganizers organizers={organizers} />
            {speakers?.length ? (
              <>
                <h2>{t('Quiénes comparten.')}</h2>
                {speakers.map((s) => (
                  <div key={s.id}>
                    <h3>{s.display_name}</h3>
                    <p>{s.bio}</p>
                  </div>
                ))}
              </>
            ) : null}
            <EventRecap
              recap={event.recap}
              photos={canShowRecap ? editorial.photos : []}
              video={canShowRecap ? editorial.video : null}
            />
          </div>
          <aside className="info-panel" id="inscripcion-evento" tabIndex={-1}>
            <span className="badge">
              {event.status === 'cancelled'
                ? t('Evento cancelado')
                : event.status === 'completed'
                  ? t('Finalizado')
                  : open
                    ? t('Inscripciones abiertas')
                    : t('Inscripciones cerradas')}
            </span>
            <dl>
              <dt>{t('Cuándo')}</dt>
              <dd>
                {eventDate(event.starts_at, event.time_zone, languageTags[language])}
                <br />
                <span className="muted">{t('Horario de Iguazú (UTC−3)')}</span>
              </dd>
              <dt>{t('Dónde')}</dt>
              <dd>
                <EventVenue event={event} />
              </dd>
              <dt>{t('Capacidad')}</dt>
              <dd>
                {event.capacity}
                {' ' + t('lugares en total.')}
                {open && available !== null
                  ? ` ${available} ${pick(language, {
                      es: 'disponibles. Si se completa, podés sumarte a la lista de espera.',
                      pt: 'disponíveis. Se lotar, você pode entrar na lista de espera.',
                      en: 'available. When full, you can join the waitlist.',
                    })}`
                  : ''}
              </dd>
            </dl>
            {onlineUrl && (
              <Button asChild>
                <a href={onlineUrl} target="_blank" rel="noopener noreferrer">
                  {t('Entrar al evento online')}
                </a>
              </Button>
            )}
            {registered ? (
              <>
                <div className="form-message">
                  {registration.status === 'waitlisted'
                    ? t('Estás en lista de espera.')
                    : t('Tu inscripción está confirmada.')}
                </div>
                {now < Date.parse(event.starts_at) && event.status !== 'completed' && (
                  <ActionForm
                    action={registrationAction}
                    submit={t('Cancelar mi inscripción')}
                    danger
                  >
                    <input type="hidden" name="event_id" value={event.id} />
                    <input type="hidden" name="intent" value="cancel" />
                  </ActionForm>
                )}
              </>
            ) : open ? (
              member ? (
                member.profile?.onboarded ? (
                  <ActionForm action={registrationAction} submit={t('Inscribirme')}>
                    <input type="hidden" name="event_id" value={event.id} />
                  </ActionForm>
                ) : (
                  <Button asChild>
                    <Link href={languagePath(language, '/dashboard/profile')}>
                      {t('Completar mi perfil')}
                    </Link>
                  </Button>
                )
              ) : (
                <Button asChild>
                  <Link href={`/login?next=${encodeURIComponent(`/events/${event.slug}`)}`}>
                    {t('Ingresar para inscribirme')}
                  </Link>
                </Button>
              )
            ) : (
              <p>{t('Las inscripciones no están disponibles en este momento.')}</p>
            )}
          </aside>
        </div>
      </div>
      {inProgress && (
        <aside aria-label={t('Estado de inscripción')} className={styles.mobileRegistration}>
          <div>
            <StatusBadge tone={state.tone}>{state.label}</StatusBadge>
          </div>
          <Button size="sm" variant={open && !registered ? 'default' : 'outline'} asChild>
            <a href="#inscripcion-evento">
              {registered ? t('Ver inscripción') : open ? t('Inscribirme') : t('Ver detalles')}
            </a>
          </Button>
        </aside>
      )}
    </PublicPageMotion>
  );
}
