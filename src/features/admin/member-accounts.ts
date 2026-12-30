import { z } from 'zod';

export const memberRole = z.enum(['admin', 'organizer', 'contributor', 'member']);
export const accountStatus = z.enum(['active', 'suspended', 'blocked', 'disabled']);
export const memberGroups = ['members', 'team'] as const;
export const teamRoles = memberRole.options.filter((role) => role !== 'member');

export type MemberListParams = Partial<
  Record<'q' | 'role' | 'status' | 'group' | 'page', string | string[]>
>;

export function memberListState(params: MemberListParams) {
  const filters = adminMemberFilters(params);
  const { p_search: q, p_group: group, p_role: role, p_status: status } = filters;
  const page =
    typeof params.page === 'string' && /^\d{1,6}$/.test(params.page)
      ? Math.min(100000, Math.max(1, Number(params.page)))
      : 1;
  const query = {
    ...(q ? { q } : {}),
    ...(status ? { status } : {}),
    ...(group === 'team' ? { group } : {}),
    ...(role ? { role } : {}),
  };
  return { filters, page, query, detailQuery: { ...query, ...(page > 1 ? { page } : {}) } };
}

export function adminMemberFilters(filters: {
  q?: unknown;
  role?: unknown;
  status?: unknown;
  group?: unknown;
}) {
  const search = typeof filters.q === 'string' ? filters.q.trim().slice(0, 80) : '';
  const group: (typeof memberGroups)[number] = filters.group === 'team' ? 'team' : 'members';
  const role =
    group === 'team' ? (teamRoles.find((value) => value === filters.role) ?? null) : null;
  const status = accountStatus.safeParse(filters.status).data ?? null;
  return { p_search: search, p_role: role, p_status: status, p_group: group } as const;
}

export const memberRoleLabels = {
  admin: 'Administrador',
  organizer: 'Organizador',
  contributor: 'Colaborador',
  member: 'Miembro',
} as const;

export const accountStatusLabels = {
  active: 'Activo',
  suspended: 'Suspendido',
  blocked: 'Bloqueado',
  disabled: 'Deshabilitado',
} as const;

export const accountStatusTones = {
  active: 'success',
  suspended: 'warning',
  blocked: 'destructive',
  disabled: 'neutral',
} as const;

export const adminMemberRows = z.array(
  z.object({
    id: z.uuid(),
    display_name: z.string(),
    city: z.string(),
    created_at: z.string(),
    roles: z.array(memberRole),
    status: accountStatus,
    deletion_requested_at: z.string().nullable(),
  }),
);

export const adminMemberAccount = z.object({
  status: accountStatus,
  suspended_until: z.string().nullable(),
  verified_email: z.string().nullable(),
});
