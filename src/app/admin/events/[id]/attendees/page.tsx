import { notFound } from 'next/navigation';
import Link from '@/components/localized-link';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { eventParticipants, requireEventManager } from '@/features/admin/event-access';
import {
  filterParticipants,
  participantFilters,
  participantStatuses,
} from '@/features/admin/participant-filters';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventDate } from '@/lib/utils';
import { EventAdminHeader } from '../event-admin-header';
import { AdminTableToolbar } from '../../../admin-table-toolbar';
import { ParticipantActions } from './participant-actions';

const tones = { confirmed: 'success', waitlisted: 'warning', cancelled: 'neutral' } as const;
const pageSize = 50;

export default async function Attendees({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    q?: string | string[];
    status?: string | string[];
    page?: string | string[];
  }>;
}) {
  const [{ t, language }, { id }, query] = await Promise.all([getI18n(), params, searchParams]);
  const member = await requireEventManager(id);
  const [result, registrations] = await Promise.all([
    member.client.from('events').select('id,title').eq('id', id).maybeSingle(),
    eventParticipants(id),
  ]);
  if (result.error) throw new Error('Could not load event');
  if (!result.data) notFound();
  const labels = {
    confirmed: t('Confirmada'),
    waitlisted: t('Lista de espera'),
    cancelled: t('Cancelada'),
  };
  const filters = participantFilters(query);
  const { keyword, status } = filters;
  const filtered = filterParticipants(registrations, filters);
  const number = new Intl.NumberFormat(languageTags[language]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const requestedPage = typeof query.page === 'string' ? Number(query.page) : 1;
  const page = Number.isSafeInteger(requestedPage)
    ? Math.max(1, Math.min(totalPages, requestedPage))
    : 1;
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const path = `/admin/events/${id}/attendees`;
  const filterQuery = new URLSearchParams();
  if (keyword) filterQuery.set('q', keyword);
  if (status) filterQuery.set('status', status);
  const pageHref = (pageNumber: number) => {
    const target = new URLSearchParams(filterQuery);
    if (pageNumber > 1) target.set('page', String(pageNumber));
    return target.size ? `${path}?${target}` : path;
  };
  return (
    <div className="grid gap-6">
      <EventAdminHeader
        event={result.data}
        current="attendees"
        canManageTeam={member.globalStaff}
      />
      <Card>
        <CardHeader>
          <h2 id="participants-heading" className="text-lg font-semibold">
            {t('Participantes')}
          </h2>
        </CardHeader>
        <CardContent className="grid gap-4">
          <AdminTableToolbar
            action={languagePath(language, path)}
            searchId="participant-query"
            searchLabel={t('Buscar participante')}
            query={keyword}
            maxLength={100}
            countLabel={t('Resultados: {count}').replace('{count}', number.format(filtered.length))}
            exportHref={`/api/admin/events/${id}/export${filterQuery.size ? `?${filterQuery}` : ''}`}
            resetHref={filterQuery.size ? path : undefined}
          >
            <div>
              <label htmlFor="participant-status">{t('Estado')}</label>
              <select id="participant-status" name="status" defaultValue={status}>
                <option value="">{t('Todos')}</option>
                {participantStatuses.map((value) => (
                  <option key={value} value={value}>
                    {labels[value]}
                  </option>
                ))}
              </select>
            </div>
          </AdminTableToolbar>
          {!rows.length ? (
            <p className="text-sm text-muted-foreground">
              {registrations.length
                ? t('No hay participantes que coincidan con la búsqueda.')
                : t('Todavía no hay inscripciones.')}
            </p>
          ) : (
            <div
              className="data-table-wrap"
              tabIndex={0}
              role="region"
              aria-labelledby="participants-heading"
            >
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">{t('Persona')}</th>
                    <th scope="col">{t('Fecha de inscripción')}</th>
                    <th scope="col">{t('Estado')}</th>
                    <th scope="col">{t('Asistencia')}</th>
                    <th scope="col">{t('Acciones')}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((registration) => (
                    <tr key={registration.id}>
                      <td>
                        <span className="font-medium">
                          {registration.display_name || t('Perfil no disponible')}
                        </span>
                        {registration.city && (
                          <span className="muted block">{registration.city}</span>
                        )}
                      </td>
                      <td>
                        <time dateTime={registration.created_at}>
                          {eventDate(registration.created_at, undefined, languageTags[language])}
                        </time>
                      </td>
                      <td>
                        <StatusBadge tone={tones[registration.status]}>
                          {labels[registration.status]}
                        </StatusBadge>
                      </td>
                      <td>
                        {registration.attended_at ? (
                          <time dateTime={registration.attended_at}>
                            {eventDate(registration.attended_at, undefined, languageTags[language])}
                          </time>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {registration.status === 'cancelled' ? (
                          '—'
                        ) : (
                          <ParticipantActions
                            eventId={id}
                            registrationId={registration.id}
                            displayName={registration.display_name || t('Perfil no disponible')}
                            confirmed={registration.status === 'confirmed'}
                            attended={Boolean(registration.attended_at)}
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {totalPages > 1 && (
            <nav
              className="flex items-center justify-between gap-2"
              aria-label={t('Páginas de participantes')}
            >
              <span className="text-sm text-muted-foreground">
                {page} / {totalPages}
              </span>
              <div className="flex gap-2">
                {page > 1 && (
                  <Button variant="outline" size="sm" asChild>
                    <Link href={pageHref(page - 1)}>{t('Anterior')}</Link>
                  </Button>
                )}
                {page < totalPages && (
                  <Button variant="outline" size="sm" asChild>
                    <Link href={pageHref(page + 1)}>{t('Siguiente')}</Link>
                  </Button>
                )}
              </div>
            </nav>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
