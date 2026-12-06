import {
  adminMemberFilters,
  adminMemberRows,
  accountStatusLabels,
  memberRoleLabels,
} from '@/features/admin/member-accounts';
import { identity } from '@/features/auth/guards';
import { csv } from '@/lib/utils';

export async function GET(request: Request) {
  const admin = await identity();
  if (!admin) return new Response('Unauthorized', { status: 401 });
  if (!admin.roles.includes('admin')) return new Response('Forbidden', { status: 403 });

  const query = new URL(request.url).searchParams;
  const filters = adminMemberFilters({
    q: query.get('q'),
    role: query.get('role'),
    status: query.get('status'),
    group: query.get('group'),
  });
  const rows: string[][] = [['Nombre', 'Ciudad', 'Rol', 'Estado', 'Fecha de alta']];
  const batchSize = 500;
  for (let from = 0; ; from += batchSize) {
    const result = await admin.client
      .rpc('admin_member_matches', filters)
      .order('created_at', { ascending: false })
      .order('id')
      .range(from, from + batchSize - 1);
    const batch = adminMemberRows.safeParse(result.data);
    if (result.error || !batch.success) return new Response('Export unavailable', { status: 500 });
    for (const member of batch.data) {
      rows.push([
        member.display_name,
        member.city,
        member.roles.map((role) => memberRoleLabels[role]).join(', '),
        accountStatusLabels[member.status],
        member.created_at,
      ]);
    }
    if (batch.data.length < batchSize) break;
  }
  return new Response(csv(rows), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="igua-users.csv"',
      'Cache-Control': 'private, no-store',
    },
  });
}
