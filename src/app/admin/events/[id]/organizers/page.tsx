import { notFound } from 'next/navigation';
import { ActionForm } from '@/components/action-form';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { staffMutation } from '@/features/admin/actions';
import { eventOrganizers, requireEventManager } from '@/features/admin/event-access';
import { languagePath } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { EventAdminHeader } from '../event-admin-header';

export default async function Organizers({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const [{ t, language }, { id }, { q }] = await Promise.all([
    getI18n(),
    params,
    searchParams,
  ]);
  const member = await requireEventManager(id);
  if (!member.globalStaff) notFound();
  const keyword = typeof q === 'string' ? q.trim().slice(0, 80) : '';
  const [result, organizers] = await Promise.all([
    member.client.from('events').select('id,title').eq('id', id).maybeSingle(),
    eventOrganizers(id),
  ]);
  if (result.error) throw new Error('Could not load event');
  if (!result.data) notFound();
  const assigned = organizers.flatMap(({ member_id }) => (member_id ? [member_id] : []));
  let candidates = member.client
    .from('profiles')
    .select('id,display_name')
    .order('display_name')
    .order('id')
    .limit(50);
  if (assigned.length) candidates = candidates.not('id', 'in', `(${assigned.join(',')})`);
  if (keyword)
    candidates = candidates.ilike('display_name', `%${keyword.replace(/[\\%_]/g, '\\$&')}%`);
  const { data: profiles, error: profileError } = await candidates;
  if (profileError) throw new Error('Could not load organizer candidates');
  const labels = {
    igua: 'IGUA.DEV',
    member: t('Miembro de IGUA.DEV'),
    external: t('Externo'),
  };
  const path = `/admin/events/${id}/organizers`;
  return (
    <div className="grid gap-6">
      <EventAdminHeader event={result.data} current="organizers" canManageTeam />
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">{t('Equipo del evento')}</h2>
        </CardHeader>
        <CardContent>
          {organizers.length ? (
            <ul className="divide-y divide-border">
              {organizers.map((organizer) => (
                <li
                  key={organizer.id}
                  className="flex flex-wrap items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="grid min-w-0 gap-1">
                    <span className="font-medium [overflow-wrap:anywhere]">
                      {organizer.kind === 'igua'
                        ? labels.igua
                        : organizer.display_name || t('Perfil no disponible')}
                    </span>
                    {organizer.kind !== 'igua' && (
                      <div className="flex flex-wrap gap-2">
                        <StatusBadge tone="neutral">{labels[organizer.kind]}</StatusBadge>
                        {organizer.kind === 'member' && (
                          <StatusBadge tone={organizer.attribution_name ? 'success' : 'neutral'}>
                            {organizer.attribution_name
                              ? `${t('Nombre público')} · ${organizer.attribution_name}`
                              : t('Solo gestión')}
                          </StatusBadge>
                        )}
                      </div>
                    )}
                  </div>
                  <details className="shrink-0">
                    <summary className="cursor-pointer text-sm">{t('Quitar organizador')}</summary>
                    <ActionForm
                      action={staffMutation}
                      submit={t('Confirmar baja')}
                      danger
                      className="mt-2 gap-2!"
                    >
                      <input type="hidden" name="action" value="remove_organizer" />
                      <input type="hidden" name="event_id" value={id} />
                      <input type="hidden" name="id" value={organizer.id} />
                    </ActionForm>
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t('Agregá al menos un organizador antes de publicar el evento.')}
            </p>
          )}
        </CardContent>
      </Card>
      {!organizers.some(({ kind }) => kind === 'igua') && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">IGUA.DEV</h2>
          </CardHeader>
          <CardContent>
            <ActionForm action={staffMutation} submit={t('Agregar a IGUA.DEV')}>
              <input type="hidden" name="action" value="add_organizer" />
              <input type="hidden" name="event_id" value={id} />
              <input type="hidden" name="kind" value="igua" />
            </ActionForm>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">{t('Agregar miembro')}</h2>
        </CardHeader>
        <CardContent className="grid gap-4">
          <p className="text-sm text-muted-foreground">
            {t('La persona podrá editar este evento y gestionar sus participantes.')}
          </p>
          <search>
            <form
              method="get"
              action={languagePath(language, path)}
              className="form gap-3! sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
            >
              <div>
                <label htmlFor="organizer-search">{t('Buscar miembro por nombre')}</label>
                <input
                  id="organizer-search"
                  name="q"
                  type="search"
                  defaultValue={keyword}
                  maxLength={80}
                />
              </div>
              <Button variant="outline" type="submit">
                {t('Buscar')}
              </Button>
            </form>
          </search>
          {profiles.length ? (
            <ActionForm action={staffMutation} submit={t('Agregar miembro')} preserveDraftOnError>
              <input type="hidden" name="action" value="add_organizer" />
              <input type="hidden" name="event_id" value={id} />
              <input type="hidden" name="kind" value="member" />
              <div>
                <label htmlFor="member-organizer">{t('Miembro de IGUA.DEV')}</label>
                <select id="member-organizer" name="member_id" defaultValue="" required>
                  <option value="" disabled>
                    {t('Seleccioná una persona')}
                  </option>
                  {profiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.display_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="attribution-name">
                  {t('Nombre público autorizado (opcional)')}
                </label>
                <input
                  id="attribution-name"
                  name="attribution_name"
                  type="text"
                  aria-describedby="attribution-name-hint"
                  maxLength={150}
                />
                <small id="attribution-name-hint">
                  {t(
                    'Completalo solo si la persona autorizó que su nombre aparezca en la ficha pública.',
                  )}
                </small>
              </div>
            </ActionForm>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t('No hay miembros disponibles para esta búsqueda.')}
            </p>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">{t('Agregar organizador externo')}</h2>
        </CardHeader>
        <CardContent>
          <ActionForm
            action={staffMutation}
            submit={t('Agregar organizador externo')}
            preserveDraftOnError
          >
            <input type="hidden" name="action" value="add_organizer" />
            <input type="hidden" name="event_id" value={id} />
            <input type="hidden" name="kind" value="external" />
            <div>
              <label htmlFor="external-organizer">{t('Nombre de la persona u organización')}</label>
              <input
                id="external-organizer"
                name="display_name"
                type="text"
                minLength={2}
                maxLength={150}
                required
              />
            </div>
          </ActionForm>
        </CardContent>
      </Card>
    </div>
  );
}
