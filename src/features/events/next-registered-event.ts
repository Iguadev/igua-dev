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
  time_zone: string;
  modality?: EventModality | null;
  venues: { name: string } | null;
  event_registrations: [{ status: RegistrationStatus }];
};

const eventColumns =
  'id,slug,title,starts_at,time_zone,venues(name),event_registrations!inner(status)';

export type NextRegisteredEvent = NonNullable<Awaited<ReturnType<typeof nextRegisteredEvent>>>;

export const nextRegisteredEvent = cache(async function nextRegisteredEvent() {
  const { client, user } = await requireMember();
  const now = new Date().toISOString();
  const read = (columns: string) =>
    client
      .from('events')
      .select(columns)
      .eq('status', 'published')
      .gt('starts_at', now)
      .eq('event_registrations.member_id', user.id)
      .in('event_registrations.status', ['confirmed', 'waitlisted'])
      .order('starts_at')
      .order('id')
      .limit(1)
      .maybeSingle()
      .overrideTypes<RegisteredEventRow, { merge: false }>();

  let result = await read(`${eventColumns},modality`);
  if (result.error?.code === '42703' && /\bmodality\b/.test(result.error.message)) {
    result = await read(eventColumns);
  }
  if (result.error) throw new Error('Could not load the next registered event');
  if (!result.data) return null;

  const { id, slug, title, starts_at, time_zone, modality, venues, event_registrations } =
    result.data;
  return {
    id,
    slug,
    title,
    starts_at,
    time_zone,
    modality: modality ?? null,
    venue: venues?.name ?? null,
    registrationStatus: event_registrations[0].status,
  };
});
