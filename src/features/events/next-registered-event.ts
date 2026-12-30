import 'server-only';
import { cache } from 'react';
import { requireMember } from '@/features/auth/guards';
import type { EventModality } from '@/lib/data';

type RegistrationStatus = 'confirmed' | 'waitlisted';

type RegisteredEventRow = {
  id: string;
  slug: string;
  title: string;
  starts_at: string;
  ends_at: string;
  time_zone: string;
  modality?: EventModality | null;
  venues: { name: string } | null;
  event_registrations: [{ status: RegistrationStatus }];
};

const eventColumns =
  'id,slug,title,starts_at,ends_at,time_zone,venues(name),event_registrations!inner(status)';

export type NextRegisteredEvent = NonNullable<
  Awaited<ReturnType<typeof activeRegistrations>>['next']
>;

export const activeRegistrations = cache(async function activeRegistrations(now: string) {
  const { client, user } = await requireMember();
  // Count the same registrations we show in My events, including meetups still in progress.
  const read = (columns: string) =>
    client
      .from('events')
      .select(columns, { count: 'exact' })
      .eq('status', 'published')
      .gt('ends_at', now)
      .eq('event_registrations.member_id', user.id)
      .in('event_registrations.status', ['confirmed', 'waitlisted'])
      .is('event_registrations.attended_at', null)
      .order('starts_at')
      .order('id')
      .limit(1)
      .overrideTypes<RegisteredEventRow[], { merge: false }>();

  let result = await read(`${eventColumns},modality`);
  if (result.error?.code === '42703' && /\bmodality\b/.test(result.error.message)) {
    result = await read(eventColumns);
  }
  if (result.error) throw new Error('Could not load the next registered event');
  const row = result.data[0];
  if (!row) return { next: null, count: 0 };
  const { venues, event_registrations, ...event } = row;
  return {
    next: {
      ...event,
      venue: venues?.name ?? null,
      registrationStatus: event_registrations[0].status,
    },
    count: result.count,
  };
});
