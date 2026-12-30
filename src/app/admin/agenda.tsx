import {
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Handshake,
  MapPin,
  PencilLine,
  Users,
} from 'lucide-react';
import Link from '@/components/localized-link';
import type { adminAccess } from '@/features/admin/event-access';
import { registrationWindow } from '@/features/admin/event-list';
import type { Event } from '@/lib/data';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import styles from './overview.module.css';

type Access = NonNullable<Awaited<ReturnType<typeof adminAccess>>>;
type AgendaEvent = Pick<
  Event,
  | 'id'
  | 'title'
  | 'starts_at'
  | 'time_zone'
  | 'status'
  | 'modality'
  | 'capacity'
  | 'registration_status'
  | 'registration_opens_at'
  | 'registration_closes_at'
> & {
  venues: { name: string } | null;
  confirmed: { count: number }[];
};

export async function Agenda({ access, now }: { access: Access; now: number }) {
  const { client, fullAdmin } = access;
  const [{ t, language }, next, drafts, projects, inquiries, completed] = await Promise.all([
    getI18n(),
    client
      .from('events')
      .select(
        'id,title,starts_at,time_zone,status,modality,capacity,registration_status,registration_opens_at,registration_closes_at,venues(name),confirmed:event_registrations(count)',
        fullAdmin ? {} : { count: 'exact' },
      )
      .eq('status', 'published')
      .gt('ends_at', new Date(now).toISOString())
      .eq('confirmed.status', 'confirmed')
      .order('starts_at')
      .order('id')
      .limit(1)
      .maybeSingle<AgendaEvent>(),
    client.from('events').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    fullAdmin
      ? client.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'pending')
      : null,
    fullAdmin
      ? client
          .from('partnership_inquiries')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'new')
      : null,
    fullAdmin
      ? null
      : client
          .from('events')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'completed'),
  ]);
  const queue = [
    {
      label: t('Eventos en borrador'),
      href: '/admin/events?status=draft',
      result: drafts,
      Icon: PencilLine,
    },
    {
      label: t('Proyectos pendientes'),
      href: '/admin/projects?estado=pending',
      result: projects,
      Icon: ClipboardList,
    },
    {
      label: t('Nuevas consultas de alianzas'),
      href: '/admin/partners?status=new',
      result: inquiries,
      Icon: Handshake,
    },
    {
      label: t('Próximos encuentros'),
      href: '/admin/events?status=upcoming',
      result: fullAdmin ? null : next,
      Icon: CalendarDays,
    },
    {
      label: t('Finalizados'),
      href: '/admin/events?status=completed',
      result: completed,
      Icon: CalendarCheck,
    },
  ];
  const locale = languageTags[language];
  const number = new Intl.NumberFormat(locale);
  const event = next.data;
  const live = event && Date.parse(event.starts_at) <= now;
  return (
    <div className={styles.split}>
      <section className={styles.agenda} aria-labelledby="next-event">
        <div className={styles.sectionHead}>
          <h2 id="next-event">{live ? t('Encuentro en curso') : t('Próximo encuentro')}</h2>
          <Link href="/admin/events">
            {t('Todos los eventos')}
            <ChevronRight size={16} aria-hidden />
          </Link>
        </div>
        {event ? (
          <EventTicket event={event} now={now} />
        ) : (
          <div className={styles.emptyTicket}>
            <CalendarDays size={29} aria-hidden />
            <div>
              <h3>
                {next.error
                  ? t('No pudimos cargar la agenda.')
                  : t('Todavía no hay encuentros programados.')}
              </h3>
              <Link href={next.error ? '/admin/events' : '/admin/events/new'}>
                {next.error ? t('Ver agenda') : t('Prepará un evento y guardalo como borrador.')}
              </Link>
            </div>
          </div>
        )}
      </section>
      <section className={styles.queue} aria-labelledby="pending-work">
        <h2 id="pending-work">{fullAdmin ? t('Para revisar') : t('Eventos')}</h2>
        <ul>
          {queue.map(
            ({ label, href, result, Icon }) =>
              result && (
                <li key={href}>
                  <Link href={href}>
                    <Icon size={18} aria-hidden />
                    <span>{label}</span>
                    <strong data-pending={!!result.count}>
                      {result.error || result.count === null ? (
                        <span title={t('No disponible')}>—</span>
                      ) : (
                        number.format(result.count)
                      )}
                    </strong>
                    <ChevronRight size={16} aria-hidden />
                  </Link>
                </li>
              ),
          )}
        </ul>
      </section>
    </div>
  );
}

async function EventTicket({ event, now }: { event: AgendaEvent; now: number }) {
  const { language, t } = await getI18n();
  const locale = languageTags[language];
  const number = new Intl.NumberFormat(locale);
  const starts = new Date(event.starts_at);
  const date = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: event.time_zone }).format(starts);
  const confirmed = event.confirmed[0]?.count;
  const status = registrationWindow(event, now);
  const base = `/admin/events/${event.id}`;
  const venue =
    event.modality === 'online' ? t('Online') : (event.venues?.name ?? t('Lugar a confirmar'));
  return (
    <div className={styles.ticket}>
      <time dateTime={event.starts_at} className={styles.stub}>
        <span>{date({ weekday: 'short' })}</span>
        <strong>{date({ day: 'numeric' })}</strong>
        <span>{date({ month: 'short', year: 'numeric' })}</span>
      </time>
      <div className={styles.eventBody}>
        <h3>
          <Link href={base + '/edit'}>{event.title}</Link>
        </h3>
        <div className={styles.place}>
          <time dateTime={event.starts_at}>
            {date({
              hour: '2-digit',
              minute: '2-digit',
              hourCycle: language === 'en' ? 'h12' : 'h23',
              timeZoneName: 'short',
            })}
          </time>
          <span>
            <MapPin size={15} aria-hidden />
            {venue}
            {event.modality === 'hybrid' && ` (${t('Híbrido')})`}
          </span>
        </div>
        <div className={styles.seats}>
          <span>
            {status === 'open'
              ? confirmed != null && confirmed >= event.capacity
                ? t('Lista de espera')
                : t('Inscripciones abiertas')
              : status === 'scheduled'
                ? t('Inscripciones programadas')
                : t('Inscripciones cerradas')}
          </span>
          {confirmed != null && (
            <strong>
              {t('{count} de {capacity} cupos')
                .replace('{count}', number.format(confirmed))
                .replace('{capacity}', number.format(event.capacity))}
            </strong>
          )}
        </div>
        {confirmed != null && (
          <div className={styles.track} aria-hidden>
            <span style={{ width: `${Math.min(confirmed / event.capacity, 1) * 100}%` }} />
          </div>
        )}
        <div className={styles.ticketLinks}>
          <Link href={base + '/attendees'}>
            <Users size={16} aria-hidden />
            {t('Participantes')}
          </Link>
          <Link href={base + '/edit'}>
            <PencilLine size={15} aria-hidden />
            {t('Editar evento')}
          </Link>
        </div>
      </div>
    </div>
  );
}
