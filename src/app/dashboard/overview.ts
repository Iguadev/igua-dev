import type { NextRegisteredEvent } from '@/features/events/next-registered-event';
import type { Event } from '@/lib/data';

export type FeaturedEvent = Omit<NextRegisteredEvent, 'registrationStatus'> & {
  registrationStatus: NextRegisteredEvent['registrationStatus'] | null;
};

export function dashboardSchedule(
  events: readonly Event[] | null,
  registration: NextRegisteredEvent | null,
  now: number,
  suggestEvent: boolean,
) {
  const upcoming = events
    ?.filter((event) => event.status === 'published' && Date.parse(event.ends_at) > now)
    .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));

  // A public suggestion should never replace a member's pass or suggest an event already underway.
  const suggestion = suggestEvent && upcoming?.find((event) => Date.parse(event.starts_at) > now);
  const featured: FeaturedEvent | null =
    registration ??
    (suggestion
      ? {
          ...suggestion,
          venue: suggestion.venues?.name ?? null,
          registrationStatus: null,
        }
      : null);

  return {
    featured,
    agenda: upcoming?.filter((event) => event.id !== featured?.id).slice(0, 3) ?? null,
  };
}
