import 'server-only';

import { cache } from 'react';
import { db } from '@/lib/supabase/server';
import { eventTimeZone } from '@/lib/utils';
import type { RecapVideo } from './recap-video';

export const recapPhotoBucket = 'event-recap-photos';

type AgendaItem = {
  id: string;
  starts_at: string;
  ends_at: string | null;
  title: string;
  description: string | null;
};

type RecapPhoto = {
  id: string;
  object_path: string;
  alt_text: string;
  caption: string | null;
};

export const eventEditorial = cache(async (eventId: string) => {
  const client = await db();
  const empty = {
    configured: false,
    agenda: [] as AgendaItem[],
    photos: [] as (RecapPhoto & { url: string | null })[],
    video: null as RecapVideo | null,
  };
  if (!client) return empty;

  const [agenda, photos, video] = await Promise.all([
    client
      .from('event_agenda_items')
      .select('id,starts_at,ends_at,title,description')
      .eq('event_id', eventId)
      .order('starts_at')
      .order('id')
      .returns<AgendaItem[]>(),
    client
      .from('event_recap_photos')
      .select('id,object_path,alt_text,caption')
      .eq('event_id', eventId)
      .order('created_at')
      .order('id')
      .returns<RecapPhoto[]>(),
    client
      .from('event_recap_videos')
      .select('provider,video_id')
      .eq('event_id', eventId)
      .maybeSingle()
      .overrideTypes<RecapVideo, { merge: false }>(),
  ]);
  const errors = [agenda.error, photos.error, video.error].filter((error) => error !== null);
  if (errors.some((error) => error.code !== 'PGRST205' && error.code !== '42P01')) {
    throw new Error('Could not load event agenda and recap');
  }
  if (errors.length) return empty;

  const photoRows = photos.data ?? [];
  const paths = photoRows.map((photo) => photo.object_path);
  const signed = paths.length
    ? (await client.storage.from(recapPhotoBucket).createSignedUrls(paths, 3600)).data
    : null;
  const urls = new Map(signed?.map(({ path, signedUrl }) => [path, signedUrl]));
  return {
    configured: true,
    agenda: agenda.data ?? [],
    photos: photoRows.map((photo) => ({ ...photo, url: urls.get(photo.object_path) || null })),
    video: video.data,
  };
});

export function agendaInputDate(date: string | null) {
  if (!date) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: eventTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(date));
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}
