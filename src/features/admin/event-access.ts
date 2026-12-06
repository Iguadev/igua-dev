import 'server-only';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { identity, requireMember } from '@/features/auth/guards';
import { db } from '@/lib/supabase/server';

export type EventOrganizerKind = 'igua' | 'member' | 'external';
export type EventOrganizer = {
  id: string;
  kind: EventOrganizerKind;
  member_id: string | null;
  display_name: string | null;
  attribution_name: string | null;
};
export type EventParticipant = {
  id: string;
  display_name: string;
  city: string | null;
  status: 'confirmed' | 'waitlisted' | 'cancelled';
  created_at: string;
  attended_at: string | null;
};

export const adminAccess = cache(async () => {
  const member = await identity();
  if (!member) return null;
  const fullAdmin = member.roles.includes('admin');
  const globalStaff = fullAdmin || member.roles.includes('organizer');
  if (globalStaff) return { ...member, fullAdmin, globalStaff, assignedEventIds: [] as string[] };
  const { data, error } = await member.client.rpc('my_managed_event_ids');
  if (error?.code === 'PGRST202') return null;
  if (error) throw new Error('Could not load event assignments');
  const assignedEventIds = (data ?? []) as string[];
  return assignedEventIds.length ? { ...member, fullAdmin, globalStaff, assignedEventIds } : null;
});

export async function canManageEvent(eventId: string) {
  if (!z.uuid().safeParse(eventId).success) return false;
  const access = await adminAccess();
  return Boolean(access && (access.globalStaff || access.assignedEventIds.includes(eventId)));
}

export async function requireEventManager(eventId: string) {
  await requireMember();
  const access = await adminAccess();
  if (!access || !(await canManageEvent(eventId))) notFound();
  return access;
}

export async function eventParticipants(eventId: string): Promise<EventParticipant[]> {
  const { client } = await requireEventManager(eventId);
  const pageSize = 500;
  const participants: EventParticipant[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client
      .rpc('event_participants', { p_event: eventId })
      .order('created_at')
      .order('id')
      .range(from, from + pageSize - 1);
    if (error) throw new Error('Could not load event participants');
    const page = (data ?? []) as EventParticipant[];
    participants.push(...page);
    if (page.length < pageSize) return participants;
  }
}

export async function eventOrganizers(eventId: string): Promise<EventOrganizer[]> {
  const { client } = await requireEventManager(eventId);
  const { data, error } = await client.rpc('event_organizers', { p_event: eventId });
  if (error) throw new Error('Could not load event organizers');
  return (data ?? []) as EventOrganizer[];
}

export const publicEventOrganizers = cache(
  async (eventId: string): Promise<{ kind: EventOrganizerKind; display_name: string }[]> => {
    const client = await db();
    if (!client) return [];
    const { data, error } = await client.rpc('public_event_organizers', { p_event: eventId });
    if (error?.code === 'PGRST202') return [];
    if (error) throw new Error('Could not load public event organizers');
    return data ?? [];
  },
);

export const eventOnlineUrl = cache(async (eventId: string): Promise<string | null> => {
  const member = await identity();
  if (!member) return null;
  const { data, error } = await member.client.rpc('event_online_url', { p_event: eventId });
  if (error) throw new Error('Could not load event link');
  return data;
});
