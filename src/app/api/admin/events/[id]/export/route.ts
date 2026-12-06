import { z } from 'zod';
import { identity } from '@/features/auth/guards';
import { canManageEvent, eventParticipants } from '@/features/admin/event-access';
import { filterParticipants, participantFilters } from '@/features/admin/participant-filters';
import { csv } from '@/lib/utils';
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const member = await identity();
  if (!member) return new Response('Unauthorized', { status: 401 });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response('Invalid event', { status: 400 });
  if (!(await canManageEvent(id))) return new Response('Forbidden', { status: 403 });
  let participants: Awaited<ReturnType<typeof eventParticipants>>;
  try {
    participants = await eventParticipants(id);
  } catch {
    return new Response('Export unavailable', { status: 500 });
  }
  const query = new URL(request.url).searchParams;
  const filtered = filterParticipants(
    participants,
    participantFilters({ q: query.get('q'), status: query.get('status') }),
  );
  const labels = { confirmed: 'Confirmada', waitlisted: 'Lista de espera', cancelled: 'Cancelada' };
  return new Response(
    csv([
      ['Nombre', 'Ciudad', 'Fecha de inscripción', 'Estado', 'Fecha de asistencia'],
      ...filtered.map((registration) => [
        registration.display_name,
        registration.city,
        registration.created_at,
        labels[registration.status],
        registration.attended_at,
      ]),
    ]),
    {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="igua-event-${id}.csv"`,
        'Cache-Control': 'private, no-store',
      },
    },
  );
}
