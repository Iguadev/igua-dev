import 'server-only';
import type { Event } from '@/lib/data';
import { getI18n } from '@/lib/i18n/server';
import { db } from '@/lib/supabase/server';

export type PublicEventCard = Pick<Event, 'id' | 'title' | 'starts_at' | 'time_zone'> & {
  url: string;
  cover: string | null;
  venue: string;
  category?: string;
  online?: boolean;
  cancelled?: boolean;
  registrationOpen?: boolean;
};

export async function publicEventCards(events: readonly Event[]): Promise<PublicEventCard[]> {
  const paths = [...new Set(events.flatMap(({ cover_path }) => (cover_path ? [cover_path] : [])))];
  const [{ t }, client] = await Promise.all([getI18n(), paths.length ? db() : null]);
  const signed = await client?.storage.from('covers').createSignedUrls(paths, 3600);
  const covers = new Map(signed?.data?.map(({ path, signedUrl }) => [path, signedUrl]));

  return events.map((event) => ({
    id: event.id,
    title: event.title,
    url: `/events/${event.slug}`,
    starts_at: event.starts_at,
    time_zone: event.time_zone,
    cover: event.cover_path ? (covers.get(event.cover_path) || null) : null,
    category: event.category,
    venue:
      event.modality === 'online'
        ? t('Online')
        : event.modality === 'hybrid'
          ? [event.venues?.name, t('Híbrido')].filter(Boolean).join(' · ')
          : (event.venues?.name ?? t('Lugar a confirmar')),
    online: event.modality === 'online',
    cancelled: event.status === 'cancelled',
    registrationOpen: event.registration_status === 'open',
  }));
}
