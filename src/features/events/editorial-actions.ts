'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { FormState } from '@/components/action-form';
import { requireEventManager } from '@/features/admin/event-access';
import { languages, languagePath } from '@/lib/i18n/routing';
import { rateLimit } from '@/lib/rate-limit';
import { recapPhotoBucket } from './editorial';
import { parseRecapVideo } from './recap-video';

const uuid = z.uuid();
const optionalTime = z.union([z.literal(''), z.iso.datetime({ offset: true })]);

function localTime(entry: FormDataEntryValue | null) {
  if (typeof entry !== 'string' || !entry) return '';
  return `${entry}:00-03:00`;
}

const agendaFields = z
  .object({
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().max(1200),
    starts_at: z.iso.datetime({ offset: true }),
    ends_at: optionalTime,
  })
  .refine(({ ends_at, starts_at }) => !ends_at || Date.parse(ends_at) > Date.parse(starts_at));

function photoFormat(file: FormDataEntryValue | null, bytes: Uint8Array) {
  if (!(file instanceof File)) return null;
  if (
    file.type === 'image/png' &&
    bytes[0] === 137 &&
    bytes[1] === 80 &&
    bytes[2] === 78 &&
    bytes[3] === 71
  )
    return 'png';
  if (file.type === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)
    return 'jpg';
  if (
    file.type === 'image/webp' &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  )
    return 'webp';
  return null;
}

export async function updateEventEditorial(_state: FormState, form: FormData): Promise<FormState> {
  const eventId = uuid.safeParse(form.get('event_id'));
  if (!eventId.success) return { message: 'Evento inválido.' };
  const { client, user } = await requireEventManager(eventId.data);
  const event = await client.from('events').select('slug').eq('id', eventId.data).maybeSingle();
  if (event.error || !event.data) return { message: 'Evento inválido.' };
  if (!(await rateLimit('staff', user.id)))
    return { message: 'Esperá unos minutos antes de volver a intentar.' };

  const action = form.get('action');
  const id = uuid.safeParse(form.get('id'));
  let error: unknown;
  if (action === 'save_agenda') {
    const fields = agendaFields.safeParse({
      title: form.get('title'),
      description: form.get('description'),
      starts_at: localTime(form.get('starts_at')),
      ends_at: localTime(form.get('ends_at')),
    });
    if (!fields.success || (form.has('id') && !id.success))
      return { message: 'Revisá el título y los horarios de la actividad.' };
    const item = {
      ...fields.data,
      event_id: eventId.data,
      ends_at: fields.data.ends_at || null,
      description: fields.data.description || null,
    };
    const result = id.success
      ? await client
          .from('event_agenda_items')
          .update(item)
          .eq('id', id.data)
          .eq('event_id', eventId.data)
          .select('id')
          .single()
      : await client.from('event_agenda_items').insert(item).select('id').single();
    error = result.error;
  } else if (action === 'remove_agenda') {
    if (!id.success) return { message: 'Datos inválidos.' };
    ({ error } = await client
      .from('event_agenda_items')
      .delete()
      .eq('id', id.data)
      .eq('event_id', eventId.data)
      .select('id')
      .single());
  } else if (action === 'save_video') {
    const value = form.get('video_url');
    const video = typeof value === 'string' ? parseRecapVideo(value) : null;
    if (!video) return { message: 'Ingresá un enlace válido de YouTube o Vimeo.' };
    ({ error } = await client
      .from('event_recap_videos')
      .upsert({ ...video, event_id: eventId.data }));
  } else if (action === 'remove_video') {
    ({ error } = await client
      .from('event_recap_videos')
      .delete()
      .eq('event_id', eventId.data)
      .select('event_id')
      .single());
  } else if (action === 'add_photo') {
    const file = form.get('photo');
    const fields = z
      .object({
        alt_text: z.string().trim().min(2).max(240),
        caption: z.string().trim().max(300),
      })
      .safeParse(Object.fromEntries(form));
    if (!fields.success || !(file instanceof File) || !file.size || file.size > 2097152)
      return { message: 'Elegí una foto de hasta 2 MB y describí qué muestra.' };
    const bytes = new Uint8Array(await file.arrayBuffer());
    const extension = photoFormat(file, bytes);
    if (!extension) return { message: 'El formato del archivo no coincide.' };
    const path = `${eventId.data}/${crypto.randomUUID()}.${extension}`;
    const bucket = client.storage.from(recapPhotoBucket);
    const uploaded = await bucket.upload(path, bytes, { contentType: file.type });
    if (uploaded.error) return { message: 'No pudimos subir la foto.' };
    ({ error } = await client.from('event_recap_photos').insert({
      ...fields.data,
      event_id: eventId.data,
      object_path: path,
      caption: fields.data.caption || null,
    }));
    if (error) await bucket.remove([path]);
  } else if (action === 'remove_photo') {
    if (!id.success) return { message: 'Datos inválidos.' };
    const result = await client
      .from('event_recap_photos')
      .delete()
      .eq('id', id.data)
      .eq('event_id', eventId.data)
      .select('object_path')
      .single();
    error = result.error;
    if (result.data) await client.storage.from(recapPhotoBucket).remove([result.data.object_path]);
  } else return { message: 'Acción no disponible.' };

  if (error) return { message: 'No pudimos guardar los cambios.' };
  for (const language of languages) {
    revalidatePath(languagePath(language, `/events/${event.data.slug}`));
    revalidatePath(languagePath(language, `/admin/events/${eventId.data}/edit`));
    revalidatePath(languagePath(language, `/admin/events/${eventId.data}/preview`));
  }
  return { ok: true, message: 'Cambio guardado.' };
}
