import Link from '@/components/localized-link';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { FeedbackState } from '@/components/ui/feedback-state';
import { requireStaff } from '@/features/auth/guards';
import {
  accountStatus,
  accountStatusLabels,
  accountStatusTones,
  adminMemberFilters,
  adminMemberRows,
  memberGroups,
  memberRoleLabels,
  teamRoles,
} from '@/features/admin/member-accounts';
import { languagePath, languageTags } from '@/lib/i18n/routing';
import { getI18n } from '@/lib/i18n/server';
import { eventTimeZone } from '@/lib/utils';
import { AdminTableToolbar } from '../admin-table-toolbar';

const membersPath = '/admin/members';
const pageSize = 25;

export default async function Members({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    role?: string;
    status?: string;
    page?: string;
    group?: string;
  }>;
}) {
  const [admin, { t, language }, filters] = await Promise.all([
    requireStaff(true),
    getI18n(),
    searchParams,
  ]);
  const memberFilters = adminMemberFilters(filters);
  const { p_search: q, p_group: group, p_role: role, p_status: status } = memberFilters;
  const page =
    typeof filters.page === 'string' && /^\d{1,6}$/.test(filters.page)
      ? Math.min(100000, Math.max(1, Number(filters.page)))
      : 1;

  const [result, countResult] = await Promise.all([
    admin.client.rpc('admin_member_list', { ...memberFilters, p_page: page }),
    admin.client.rpc('admin_member_matches', memberFilters, { count: 'exact' }).limit(1),
  ]);
  const members = adminMemberRows.safeParse(result.data);
  if (result.error || !members.success) throw new Error('Could not load members');
  if (countResult.error && countResult.error.code !== 'PGRST202')
    throw new Error('Could not count members');
  const number = new Intl.NumberFormat(languageTags[language]);
  const count = countResult.count;
  const countLabel =
    count === null
      ? t('Total no disponible')
      : t('Resultados: {count}').replace('{count}', number.format(count));
  const nextPage = page < 100000 && members.data.length > pageSize;
  const date = new Intl.DateTimeFormat(languageTags[language], {
    dateStyle: 'medium',
    timeZone: eventTimeZone,
  });
  const commonFilters = { ...(q ? { q } : {}), ...(status ? { status } : {}) };
  const groupQuery = group === 'team' ? { group } : {};
  const exportQuery = new URLSearchParams();
  if (q) exportQuery.set('q', q);
  if (status) exportQuery.set('status', status);
  if (group === 'team') exportQuery.set('group', group);
  if (role) exportQuery.set('role', role);
  const paginationHref = (target: number) => ({
    pathname: membersPath,
    query: {
      ...commonFilters,
      ...groupQuery,
      ...(role ? { role } : {}),
      page: target,
    },
  });
  const groupLabels = { members: t('Usuarios normales'), team: t('Equipo') };
  const hasFilters = Boolean(q || role || status);
  const emptyState =
    page > 1
      ? {
          title: t('No hay resultados en esta página.'),
          description: t('Volvé a la página anterior.'),
        }
      : hasFilters
        ? {
            title: t('No hay integrantes que coincidan con tu búsqueda.'),
            description: t('Probá con otros filtros.'),
          }
        : group === 'team'
          ? {
              title: t('El equipo todavía no tiene integrantes.'),
              description: t('Podés asignar un rol de equipo desde la ficha de un usuario.'),
            }
          : {
              title: t('Todavía no hay usuarios normales.'),
              description: t('Las nuevas cuentas aparecen acá cuando se registran.'),
            };

  return (
    <section className="grid min-w-0 gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t('Usuarios')}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t('Gestioná los perfiles, roles y estados de cuenta.')}
        </p>
      </div>

      <nav className="filter-bar" aria-label={t('Grupos de usuarios')}>
        {memberGroups.map((value) => (
          <Link
            key={value}
            href={{
              pathname: membersPath,
              query: {
                ...commonFilters,
                ...(value === 'team' ? { group: value } : {}),
                ...(value === group && role ? { role } : {}),
              },
            }}
            className={`filter${group === value ? ' active' : ''}`}
            aria-current={group === value ? 'page' : undefined}
          >
            {groupLabels[value]}
          </Link>
        ))}
      </nav>

      <AdminTableToolbar
        action={languagePath(language, membersPath)}
        searchId="member-query"
        searchLabel={t('Buscar por nombre')}
        query={q}
        maxLength={80}
        countLabel={countLabel}
        exportHref={`/api/admin/members/export${exportQuery.size ? `?${exportQuery}` : ''}`}
        resetHref={
          hasFilters ? `${membersPath}${group === 'team' ? '?group=team' : ''}` : undefined
        }
      >
        {group === 'team' && <input name="group" type="hidden" value="team" />}
        {group === 'team' && (
          <div>
            <label htmlFor="role">{t('Rol')}</label>
            <select id="role" name="role" defaultValue={role ?? ''}>
              <option value="">{t('Todos')}</option>
              {teamRoles.map((value) => (
                <option key={value} value={value}>
                  {t(memberRoleLabels[value])}
                </option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="status">{t('Estado')}</label>
          <select id="status" name="status" defaultValue={status ?? ''}>
            <option value="">{t('Todos')}</option>
            {accountStatus.options.map((value) => (
              <option key={value} value={value}>
                {t(accountStatusLabels[value])}
              </option>
            ))}
          </select>
        </div>
      </AdminTableToolbar>

      {members.data.length ? (
        <div className="data-table-wrap" role="region" aria-label={groupLabels[group]} tabIndex={0}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">{t('Persona')}</th>
                <th scope="col">{t('Ciudad')}</th>
                <th scope="col">{t('Rol')}</th>
                <th scope="col">{t('Estado')}</th>
                <th scope="col">{t('Fecha de alta')}</th>
                <th scope="col">{t('Acciones')}</th>
              </tr>
            </thead>
            <tbody>
              {members.data.slice(0, pageSize).map((member) => (
                <tr key={member.id}>
                  <td>
                    <Link
                      className="text-link font-semibold"
                      href={{ pathname: `${membersPath}/${member.id}`, query: groupQuery }}
                    >
                      {member.display_name || t('Onboarding pendiente')}
                    </Link>
                    {member.deletion_requested_at && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t('Solicitó eliminar su cuenta.')}
                      </p>
                    )}
                  </td>
                  <td>{member.city || '—'}</td>
                  <td>
                    {member.roles.map((value) => t(memberRoleLabels[value])).join(', ') || '—'}
                  </td>
                  <td>
                    <StatusBadge tone={accountStatusTones[member.status]}>
                      {t(accountStatusLabels[member.status])}
                    </StatusBadge>
                  </td>
                  <td>
                    <time dateTime={member.created_at}>
                      {date.format(new Date(member.created_at))}
                    </time>
                  </td>
                  <td>
                    {member.id === admin.user.id ? (
                      '—'
                    ) : (
                      <Button variant="secondary" size="sm" asChild>
                        <Link
                          href={{
                            pathname: `${membersPath}/${member.id}`,
                            query: groupQuery,
                            hash: 'rol',
                          }}
                        >
                          {t('Editar rol')}
                          <span className="sr-only">
                            {' '}
                            {member.display_name || t('Onboarding pendiente')}
                          </span>
                        </Link>
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <FeedbackState variant="empty" {...emptyState} />
      )}

      {(page > 1 || nextPage) && (
        <nav className="flex flex-wrap items-center gap-3" aria-label={t('Páginas de usuarios')}>
          {page > 1 && (
            <Button variant="secondary" asChild>
              <Link href={paginationHref(page - 1)}>{t('Anterior')}</Link>
            </Button>
          )}
          <span className="min-w-6 text-center text-sm text-muted-foreground" aria-current="page">
            {page}
          </span>
          {nextPage && (
            <Button variant="secondary" asChild>
              <Link href={paginationHref(page + 1)}>{t('Siguiente')}</Link>
            </Button>
          )}
        </nav>
      )}
    </section>
  );
}
