import { ChevronDown, MapPinPlus, Plus } from 'lucide-react';
import { notFound, redirect } from 'next/navigation';
import { ActionForm, Field } from '@/components/action-form';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { staffMutation } from '@/features/admin/actions';
import { adminAccess } from '@/features/admin/event-access';
import {
  eventFilters,
  eventListHref,
  eventPageSize,
  eventStates,
  registrationWindow,
} from '@/features/admin/event-list';
import { requireMember } from '@/features/auth/guards';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';
import { AdminTableToolbar } from '../admin-table-toolbar';
import styles from '../admin.module.css';

const tones = {
  draft: 'neutral',
  published: 'success',
  completed: 'info',
  cancelled: 'destructive',
} as const;

export default async function AdminEvents({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string | string[];
    q?: string | string[];
    page?: string | string[];
  }>;
}) {
  const [{ t, language }, member, access, query] = await Promise.all([
    getI18n(),
    requireMember(),
    adminAccess(),
    searchParams,
  ]);
  if (!access || (!access.globalStaff && !access.assignedEventIds.length)) notFound();
  const { status, keyword, page } = eventFilters(query);
  const now = Date.now();
  const start = (page - 1) * eventPageSize;
  let events = member.client
    .from('events')
    .select(
      'id,title,status,starts_at,ends_at,time_zone,registration_status,registration_opens_at,registration_closes_at,modality',
      { count: 'exact' },
    )
    .order('starts_at', { ascending: status === 'upcoming' })
    .order('id');
  if (!access.globalStaff) events = events.in('id', access.assignedEventIds);
  if (status === 'upcoming')
    events = events.eq('status', 'published').gt('ends_at', new Date(now).toISOString());
  else if (status) events = events.eq('status', status);
  if (keyword) events = events.ilike('title', `%${keyword.replace(/[\\%_]/g, '\\$&')}%`);
  const {
    data,
    error,
    count,
    status: responseStatus,
  } = await events.range(start, start + eventPageSize - 1);
  if (page > 1 && (responseStatus === 416 || data?.length === 0)) {
    redirect(languagePath(language, eventListHref(status, keyword)));
  }
  if (error || !data) throw new Error('Could not load events');

  const number = new Intl.NumberFormat(languageTags[language]);
  const statusNames = {
    draft: t('Borrador'),
    published: t('Publicado'),
    completed: t('Finalizado'),
    cancelled: t('Cancelado'),
  };
  const filters = {
    upcoming: t('Próximos encuentros'),
    draft: t('Borradores'),
    published: t('Publicados'),
    completed: t('Finalizados'),
    cancelled: t('Cancelados'),
  };
  const modalities: Record<string, string> = {
    in_person: t('Presencial'),
    online: t('Online'),
    hybrid: t('Híbrido'),
  };
  const registrationLabels = {
    open: t('Inscripciones abiertas'),
    closed: t('Inscripciones cerradas'),
    scheduled: t('Inscripciones programadas'),
  };
  const nextPage = count === null ? data.length === eventPageSize : start + data.length < count;
  return (
    <div className="grid min-w-0 gap-5">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 id="admin-events-heading">{t('Eventos')}</h1>
        {access.globalStaff && (
          <Button asChild>
            <Link href="/admin/events/new">
              <Plus size={18} aria-hidden />
              {t('Crear evento')}
            </Link>
          </Button>
        )}
      </header>
      <nav className="filter-bar" aria-label={t('Filtrar eventos')}>
        {([undefined, 'upcoming', ...eventStates] as const).map((key) => (
          <Link
            key={key ?? 'all'}
            className={`filter${status === key ? ' active' : ''}`}
            aria-current={status === key ? 'page' : undefined}
            href={eventListHref(key, keyword)}
          >
            {key ? filters[key] : t('Todos')}
          </Link>
        ))}
      </nav>
      <AdminTableToolbar
        action={languagePath(language, '/admin/events')}
        searchId="event-query"
        searchLabel={t('Buscar por título')}
        query={keyword}
        maxLength={100}
        countLabel={
          count === null
            ? t('Total no disponible')
            : t('Resultados: {count}').replace('{count}', number.format(count))
        }
        resetHref={keyword || status ? '/admin/events' : undefined}
      >
        {status && <input type="hidden" name="status" value={status} />}
      </AdminTableToolbar>
      {data.length ? (
        <div
          className={`data-table-wrap ${styles.records}`}
          tabIndex={0}
          role="region"
          aria-labelledby="admin-events-heading"
        >
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{t('Evento')}</th>
                <th scope="col">{t('Fecha')}</th>
                <th scope="col">{t('Estado')}</th>
                <th scope="col">{t('Gestión')}</th>
              </tr>
            </thead>
            <tbody>
              {data.map((event) => {
                const eventStatus = eventStates.find((value) => value === event.status);
                const live =
                  eventStatus === 'published' &&
                  Date.parse(event.starts_at) <= now &&
                  Date.parse(event.ends_at) > now;
                const base = `/admin/events/${event.id}`;
                return (
                  <tr key={event.id}>
                    <td>
                      <Link href={base + '/edit'} className="text-link font-semibold">
                        {event.title}
                      </Link>
                      {event.modality && (
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {modalities[event.modality]}
                        </span>
                      )}
                    </td>
                    <td>
                      <time dateTime={event.starts_at}>
                        {eventDate(event.starts_at, event.time_zone, languageTags[language])}
                      </time>
                    </td>
                    <td>
                      {eventStatus && (
                        <StatusBadge tone={tones[eventStatus]}>
                          {live ? t('Encuentro en curso') : statusNames[eventStatus]}
                        </StatusBadge>
                      )}
                      {eventStatus === 'published' && (
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {registrationLabels[registrationWindow(event, now)]}
                        </span>
                      )}
                    </td>
                    <td>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={base + '/attendees'}>
                          {t('Participantes')}
                          <span className="sr-only">{' ' + event.title}</span>
                        </Link>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p role="status" className={styles.muted}>
          {keyword ? t('No hay eventos para esta búsqueda.') : t('No hay eventos en esta vista.')}
        </p>
      )}
      {(page > 1 || nextPage) && (
        <nav aria-label={t('Páginas de eventos')} className="flex flex-wrap items-center gap-3">
          {page > 1 && (
            <Button variant="outline" size="sm" asChild>
              <Link href={eventListHref(status, keyword, page - 1)}>{t('Anterior')}</Link>
            </Button>
          )}
          <span aria-current="page">{number.format(page)}</span>
          {nextPage && (
            <Button variant="outline" size="sm" asChild>
              <Link href={eventListHref(status, keyword, page + 1)}>{t('Siguiente')}</Link>
            </Button>
          )}
        </nav>
      )}
      {access.globalStaff && (
        <details className={styles.venue}>
          <summary>
            <MapPinPlus size={18} aria-hidden />
            {t('Agregar un espacio.')}
            <ChevronDown size={16} aria-hidden />
          </summary>
          <ActionForm action={staffMutation} submit={t('Guardar espacio')} preserveDraftOnError>
            <input type="hidden" name="action" value="venue" />
            <div className="form-row">
              <Field name="name" label={t('Nombre del lugar')} required />
              <Field name="address" label={t('Dirección')} required />
            </div>
            <Field name="map_url" label={t('Enlace al mapa (https, opcional)')} type="url" />
          </ActionForm>
        </details>
      )}
    </div>
  );
}
