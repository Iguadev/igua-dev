import type { EventParticipant } from './event-access';

export const participantStatuses = ['confirmed', 'waitlisted', 'cancelled'] as const;

export function participantFilters(filters: { q?: unknown; status?: unknown }) {
  const keyword = typeof filters.q === 'string' ? filters.q.trim().slice(0, 100) : '';
  const status = participantStatuses.find((value) => value === filters.status) ?? '';
  return { keyword, status };
}

function searchable(value: string | null) {
  return (value ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

export function filterParticipants(
  registrations: EventParticipant[],
  { keyword, status }: ReturnType<typeof participantFilters>,
) {
  const normalized = searchable(keyword);
  return registrations.filter(
    (item) =>
      (!status || item.status === status) &&
      (!normalized ||
        searchable(item.display_name).includes(normalized) ||
        searchable(item.city).includes(normalized)),
  );
}
