import { notFound } from 'next/navigation';
import { ActionForm, Field } from '@/components/action-form';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { staffMutation } from '@/features/admin/actions';
import { adminAccess } from '@/features/admin/event-access';
import { requireMember } from '@/features/auth/guards';
import { languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';

const statuses = ['draft', 'published', 'completed', 'cancelled'] as const;
const tones = {
  draft: 'neutral',
  published: 'success',
  completed: 'info',
  cancelled: 'destructive',
} as const;

export default async function AdminEvents({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  const [{ t, language }, member, access, query] = await Promise.all([
    getI18n(),
    requireMember(),
    adminAccess(),
    searchParams,
  ]);
  if (!access || (!access.globalStaff && !access.assignedEventIds.length)) notFound();
  const status = statuses.find((value) => value === query.status);
  let events = member.client
    .from('events')
    .select('id,title,status,starts_at,time_zone,registration_status,modality')
    .order('starts_at', { ascending: false });
  if (status) events = events.eq('status', status);
  if (!access.globalStaff) events = events.in('id', access.assignedEventIds);
  const { data, error } = await events;
  if (error) throw new Error('Could not load events');
  const statusNames = {
    draft: t('Borrador'),
    published: t('Publicado'),
    completed: t('Finalizado'),
    cancelled: t('Cancelado'),
  };
  const filters = {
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
  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 id="admin-events-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {t('Eventos')}
        </h1>
        {access.globalStaff && (
          <Button asChild>
            <Link href="/admin/events/new">{t('Crear evento')}</Link>
          </Button>
        )}
      </header>
      <Card>
        <CardContent className="grid gap-4">
          <nav className="filter-bar" aria-label={t('Filtrar eventos')}>
            {[undefined, ...statuses].map((key) => (
              <Link
                key={key ?? 'all'}
                className={`filter${status === key ? ' active' : ''}`}
                aria-current={status === key ? 'page' : undefined}
                href={`/admin/events${key ? `?status=${key}` : ''}`}
              >
                {key ? filters[key] : t('Todos')}
              </Link>
            ))}
          </nav>
          {data.length ? (
            <div
              className="data-table-wrap"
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
                    const eventStatus = statuses.find((value) => value === event.status);
                    return (
                      <tr key={event.id}>
                        <td>
                          <Link
                            href={`/admin/events/${event.id}/edit`}
                            className="text-link font-medium"
                          >
                            {event.title}
                          </Link>
                          {event.modality && (
                            <span className="muted block">{modalities[event.modality]}</span>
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
                              {statusNames[eventStatus]}
                            </StatusBadge>
                          )}
                          <span className="muted block">
                            {event.registration_status === 'open'
                              ? t('Inscripciones abiertas')
                              : t('Inscripciones cerradas')}
                          </span>
                        </td>
                        <td>
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/admin/events/${event.id}/attendees`}>
                              {t('Participantes')}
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
            <p className="text-sm text-muted-foreground">{t('No hay eventos en esta vista.')}</p>
          )}
        </CardContent>
      </Card>
      {access.globalStaff && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">{t('Agregar un espacio.')}</h2>
          </CardHeader>
          <CardContent>
            <ActionForm action={staffMutation} submit={t('Guardar espacio')} preserveDraftOnError>
              <input type="hidden" name="action" value="venue" />
              <div className="form-row">
                <Field name="name" label={t('Nombre del lugar')} required />
                <Field name="address" label={t('Dirección')} required />
              </div>
              <Field name="map_url" label={t('Enlace al mapa (https, opcional)')} type="url" />
            </ActionForm>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
