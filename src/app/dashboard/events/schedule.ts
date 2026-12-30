import type { Event } from '@/lib/data';

export type Meeting = Pick<
  Event,
  'id' | 'title' | 'slug' | 'starts_at' | 'ends_at' | 'time_zone' | 'status' | 'modality'
> & { venues: { name: string } | null };

export type Registration = {
  id: string;
  status: 'confirmed' | 'waitlisted' | 'cancelled';
  attended_at: string | null;
  events: Meeting | null;
};

export function memberSchedule(registrations: Registration[], now: number) {
  const upcoming: (Registration & { events: Meeting; status: 'confirmed' | 'waitlisted' })[] = [];
  const history: Registration[] = [];
  for (const entry of registrations) {
    const { events, status } = entry;
    if (
      events?.status === 'published' &&
      status !== 'cancelled' &&
      !entry.attended_at &&
      Date.parse(events.ends_at) > now
    ) {
      upcoming.push({ ...entry, events, status });
    } else {
      history.push(entry);
    }
  }
  upcoming.sort((a, b) => Date.parse(a.events.starts_at) - Date.parse(b.events.starts_at));
  const start = (entry: Registration) =>
    entry.events ? Date.parse(entry.events.starts_at) : -Infinity;
  history.sort((a, b) => start(b) - start(a));
  return { upcoming, history };
}

export function upcomingAgenda(all: Event[], registrations: Registration[], now: number) {
  const byEvent = new Map(registrations.map((entry) => [entry.events?.id, entry]));
  return all
    .filter((event) => event.status === 'published' && Date.parse(event.ends_at) > now)
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))
    .map((event) => {
      const current = byEvent.get(event.id);
      return {
        id: event.id,
        events: event,
        status: current?.status === 'cancelled' ? undefined : current?.status,
        attended_at: current?.attended_at,
      };
    });
}
