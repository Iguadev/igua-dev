import type { Event } from '@/lib/data';

export const eventStates = ['draft', 'published', 'completed', 'cancelled'] as const;
export type EventFilter = (typeof eventStates)[number] | 'upcoming';
export const eventPageSize = 20;

export function eventFilters(query: { status?: unknown; q?: unknown; page?: unknown }) {
  const status =
    query.status === 'upcoming' ? 'upcoming' : eventStates.find((value) => value === query.status);
  const keyword = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const page =
    typeof query.page === 'string' && /^\d{1,6}$/.test(query.page)
      ? Math.max(1, Number(query.page))
      : 1;
  return { status, keyword, page } as const;
}

export function eventListHref(status?: EventFilter, keyword = '', page = 1) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (keyword) params.set('q', keyword);
  if (page > 1) params.set('page', String(page));
  return `/admin/events${params.size ? `?${params}` : ''}`;
}

type RegistrationWindow = Pick<
  Event,
  | 'status'
  | 'starts_at'
  | 'registration_status'
  | 'registration_opens_at'
  | 'registration_closes_at'
>;

export function registrationWindow(event: RegistrationWindow, now: number) {
  if (
    event.status !== 'published' ||
    event.registration_status !== 'open' ||
    now >= Date.parse(event.starts_at) ||
    (event.registration_closes_at && now >= Date.parse(event.registration_closes_at))
  )
    return 'closed';
  return event.registration_opens_at && now < Date.parse(event.registration_opens_at)
    ? 'scheduled'
    : 'open';
}
