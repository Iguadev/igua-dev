'use server';
import { z } from 'zod';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { getI18n } from '@/lib/i18n/server';
import { languagePath } from '@/lib/i18n/routing';
import { requireStaff } from '@/features/auth/guards';
import { requireEventManager } from '@/features/admin/event-access';
import { pageInput, programInput } from './editor';
import { eventSchema } from '@/lib/validation';
import { rateLimit } from '@/lib/rate-limit';
import { slugify } from '@/lib/utils';
import type { FormState } from '@/components/action-form';

function eventFormDate(value: FormDataEntryValue | null) {
  if (typeof value !== 'string') return '';
  const local = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(:\d{2}(?:\.\d+)?)?$/.exec(value);
  if (!local) return value;
  return `${local[1]}${local[2] ?? ':00'}-03:00`;
}

const eventSaveMessages: Record<string, string> = {
  EVENT_MODALITY_REQUIRED: 'Elegí una modalidad para el evento.',
  EVENT_ORGANIZER_REQUIRED: 'Agregá al menos un organizador antes de publicar.',
  EVENT_VENUE_REQUIRED: 'Elegí una sede para publicar el evento.',
  EVENT_ONLINE_LINK_REQUIRED: 'Agregá el enlace online para publicar el evento.',
};

export async function saveEvent(_state: FormState, form: FormData): Promise<FormState> {
  const rawId = form.get('id');
  const id = rawId ? z.uuid().safeParse(rawId) : null;
  if (id && !id.success) return { message: 'Evento inválido.' };
  const eventId = id?.data ?? null;
  const member = eventId ? await requireEventManager(eventId) : await requireStaff();
  const status = form.get('status');
  const parsed = eventSchema.safeParse({
    ...Object.fromEntries(form),
    status: status ?? 'draft',
    venue_id: form.get('venue_id') ?? '',
    recap: form.get('recap') ?? '',
    starts_at: eventFormDate(form.get('starts_at')),
    ends_at: eventFormDate(form.get('ends_at')),
    registration_opens_at: eventFormDate(form.get('registration_opens_at')),
    registration_closes_at: eventFormDate(form.get('registration_closes_at')),
  });
  if (!parsed.success) return { message: 'Revisá los campos, el slug y las fechas del evento.' };
  const modality = z
    .enum(['in_person', 'online', 'hybrid', ''])
    .safeParse(form.get('modality') ?? '');
  if (!modality.success || (!eventId && !modality.data))
    return { message: 'Elegí una modalidad para el evento.' };
  const onlineUrl = z
    .union([z.literal(''), z.url({ protocol: /^https$/ }).max(2048)])
    .safeParse(form.get('online_url') ?? '');
  if (!onlineUrl.success) return { message: 'Ingresá un enlace online HTTPS válido.' };
  if (!(await rateLimit('staff', member.user.id)))
    return { message: 'Esperá unos minutos antes de volver a guardar.' };
  const result = await member.client.rpc('save_managed_event', {
    p_event: eventId,
    p_data: {
      ...parsed.data,
      status: status === null ? null : parsed.data.status,
      modality: modality.data,
    },
    p_online_url: onlineUrl.data || null,
  });
  if (result.error)
    return {
      message:
        eventSaveMessages[result.error.message] ??
        'No pudimos guardar el evento. Revisá que el slug sea único y la capacidad no sea menor a las inscripciones confirmadas.',
    };
  updateTag('public-event');
  revalidatePath('/events');
  revalidatePath('/admin/events');
  redirect(languagePath((await getI18n()).language, `/admin/events/${result.data}/edit?saved=1`));
}
export async function staffMutation(_state: FormState, form: FormData): Promise<FormState> {
  const action = String(form.get('action'));
  const participantAction = action === 'attendance' || action === 'remove_registration';
  const eventId = z.uuid().safeParse(form.get('event_id'));
  if (participantAction && !eventId.success) return { message: 'Evento inválido.' };
  const member =
    participantAction && eventId.success
      ? await requireEventManager(eventId.data)
      : await requireStaff(
          ![
            'venue',
            'speaker',
            'program',
            'program_event',
            'add_organizer',
            'remove_organizer',
          ].includes(action),
        );
  if (!(await rateLimit('staff', member.user.id)))
    return { message: 'Esperá unos minutos antes de volver a intentar.' };
  const id = z.uuid().safeParse(form.get('id'));
  let error: unknown = null;
  if (action === 'role') {
    const role = z
      .enum(['member', 'contributor', 'organizer', 'admin'])
      .safeParse(form.get('role'));
    if (!id.success || !role.success) return { message: 'Datos inválidos.' };
    ({ error } = await member.client.rpc('set_member_role', {
      p_member: id.data,
      p_role: role.data,
    }));
  } else if (action === 'attendance') {
    if (!id.success) return { message: 'Inscripción inválida.' };
    ({ error } = await member.client.rpc('mark_attendance', {
      p_registration: id.data,
      p_attended: form.get('attended') === 'true',
    }));
  } else if (action === 'remove_registration') {
    if (!id.success || !eventId.success) return { message: 'Inscripción inválida.' };
    ({ error } = await member.client.rpc('remove_event_registration', {
      p_event: eventId.data,
      p_registration: id.data,
    }));
  } else if (action === 'add_organizer') {
    const kind = z.enum(['igua', 'member', 'external']).safeParse(form.get('kind'));
    const name = z
      .string()
      .trim()
      .max(150)
      .safeParse(form.get('attribution_name') ?? '');
    const externalName = z.string().trim().min(2).max(150).safeParse(form.get('display_name'));
    const memberId = z.uuid().safeParse(form.get('member_id'));
    if (
      !eventId.success ||
      !kind.success ||
      !name.success ||
      (kind.data === 'member' && (!memberId.success || name.data.length === 1)) ||
      (kind.data === 'external' && !externalName.success)
    ) {
      return { message: 'Revisá los datos del organizador.' };
    }
    ({ error } = await member.client.rpc('add_event_organizer', {
      p_event: eventId.data,
      p_kind: kind.data,
      p_member: kind.data === 'member' ? memberId.data : null,
      p_name:
        kind.data === 'external' ? externalName.data : kind.data === 'member' ? name.data : null,
    }));
  } else if (action === 'remove_organizer') {
    if (!id.success || !eventId.success) return { message: 'Revisá los datos del organizador.' };
    const result = await member.client.rpc('remove_event_organizer', {
      p_event: eventId.data,
      p_organizer: id.data,
    });
    if (result.error?.message === 'EVENT_ORGANIZER_REQUIRED') {
      return { message: 'Agregá otro organizador antes de quitar al último.' };
    }
    error = result.error;
  } else if (action === 'inquiry') {
    const statuses = z.enum(['new', 'contacted', 'closed']);
    const status = statuses.safeParse(form.get('status'));
    const previous = statuses.safeParse(form.get('previous_status'));
    if (!id.success || !status.success || !previous.success) return { message: 'Datos inválidos.' };
    const result = await member.client
      .from('partnership_inquiries')
      .update({ status: status.data })
      .eq('id', id.data)
      .eq('status', previous.data)
      .select('id')
      .maybeSingle();
    if (!result.error && !result.data)
      return { message: 'La consulta cambió. Recargá la página antes de actualizarla.' };
    error = result.error;
  } else if (action === 'partner') {
    const parsed = z
      .object({
        name: z.string().trim().min(2).max(150),
        website: z.union([z.literal(''), z.url().refine((v) => /^https?:\/\//.test(v))]),
        category: z.string().trim().min(2).max(60),
      })
      .safeParse(Object.fromEntries(form));
    if (!parsed.success) return { message: 'Revisá el nombre, la categoría y el enlace.' };
    const data = {
      ...parsed.data,
      website: parsed.data.website || null,
      approved: form.get('approved') === 'on',
    };
    if (form.get('id')) {
      const revision = z.iso.datetime({ offset: true }).safeParse(form.get('revision'));
      if (!id.success || !revision.success) return { message: 'Datos inválidos.' };
      const result = await member.client
        .from('partners')
        .update(data)
        .eq('id', id.data)
        .eq('updated_at', revision.data)
        .select('id')
        .maybeSingle();
      if (!result.error && !result.data)
        return { message: 'La alianza cambió. Recargá la página antes de guardar.' };
      error = result.error;
    } else {
      ({ error } = await member.client.from('partners').insert(data));
    }
  } else if (action === 'content' || action === 'program') {
    const raw = Object.fromEntries(form);
    const parsed = action === 'content' ? pageInput.safeParse(raw) : programInput.safeParse(raw);
    if (!parsed.success)
      return {
        message:
          action === 'content'
            ? 'Revisá el título, slug y contenido (mínimo 20 caracteres).'
            : 'Revisá el programa y su descripción.',
      };
    const values =
      'body' in parsed.data
        ? { ...parsed.data, published: form.get('published') === 'on' }
        : parsed.data;
    const table = member.client.from(action === 'content' ? 'content_pages' : 'programs');
    if (form.has('id')) {
      const revision = z.iso.datetime({ offset: true }).safeParse(form.get('revision'));
      if (!id.success || !revision.success) return { message: 'Datos inválidos.' };
      const result = await table
        .update(values)
        .eq('id', id.data)
        .eq('slug', values.slug)
        .eq('updated_at', revision.data)
        .select('id')
        .maybeSingle();
      if (!result.error && !result.data)
        return { message: 'Este contenido cambió. Recargá la página antes de guardar.' };
      error = result.error;
    } else {
      const result = await table.insert<typeof values>(values);
      if (result.error?.code === '23505')
        return {
          message: 'Ese identificador ya existe. Elegí otro o editá el registro existente.',
        };
      error = result.error;
    }
  } else if (action === 'venue') {
    const parsed = z
      .object({
        name: z.string().trim().min(2).max(150),
        address: z.string().trim().min(5).max(300),
        map_url: z.union([z.literal(''), z.url().startsWith('https://')]),
      })
      .safeParse(Object.fromEntries(form));
    if (!parsed.success) return { message: 'Revisá el nombre, dirección y URL del mapa.' };
    ({ error } = await member.client
      .from('venues')
      .insert({ ...parsed.data, map_url: parsed.data.map_url || null }));
  } else if (action === 'speaker') {
    const parsed = z
      .object({
        event_id: z.uuid(),
        display_name: z.string().trim().min(2).max(100),
        bio: z.string().max(1500),
      })
      .safeParse(Object.fromEntries(form));
    if (!parsed.success) return { message: 'Revisá los datos de la persona invitada.' };
    ({ error } = await member.client.from('event_speakers').insert(parsed.data));
  } else if (action === 'program_event') {
    const parsed = z
      .object({ event_id: z.uuid(), program_id: z.uuid() })
      .safeParse(Object.fromEntries(form));
    if (!parsed.success) return { message: 'Elegí un programa y un evento.' };
    ({ error } = await member.client
      .from('program_events')
      .upsert(parsed.data, { onConflict: 'program_id,event_id' }));
  } else return { message: 'Acción no disponible.' };
  if (error) return { message: 'No pudimos completar la acción. Revisá los datos y tus permisos.' };
  if (action === 'partner' || action === 'content' || action === 'program') {
    updateTag(`public-${action}`);
  }
  if (action === 'add_organizer' || action === 'remove_organizer' || participantAction) {
    updateTag('public-event');
  }
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Cambio guardado.' };
}
export async function uploadEventCover(_state: FormState, form: FormData): Promise<FormState> {
  const id = z.uuid().safeParse(form.get('id'));
  const file = form.get('cover');
  if (
    !id.success ||
    !(file instanceof File) ||
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    file.size === 0 ||
    file.size > 2097152
  )
    return { message: 'Elegí un evento y una imagen JPG, PNG o WebP de hasta 2 MB.' };
  const member = await requireEventManager(id.data);
  if (!(await rateLimit('cover', member.user.id))) return { message: 'Intentá más tarde.' };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const valid =
    (file.type === 'image/png' &&
      bytes[0] === 137 &&
      bytes[1] === 80 &&
      bytes[2] === 78 &&
      bytes[3] === 71) ||
    (file.type === 'image/jpeg' && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) ||
    (file.type === 'image/webp' &&
      String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
      String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP');
  if (!valid) return { message: 'El formato del archivo no coincide.' };
  const path = `${id.data}/${slugify(file.name).slice(0, 40)}-${crypto.randomUUID()}`;
  const { error } = await member.client.storage
    .from('covers')
    .upload(path, bytes, { contentType: file.type });
  if (error) return { message: 'No pudimos subir la portada.' };
  const update = await member.client.rpc('set_event_cover', {
    p_event: id.data,
    p_cover_path: path,
  });
  if (update.error) {
    await member.client.storage.from('covers').remove([path]);
    return {
      message: 'No pudimos asociar la portada al evento. Intentá nuevamente.',
    };
  }
  updateTag('public-event');
  revalidatePath('/events');
  revalidatePath('/admin/events');
  revalidatePath('/admin/events/[id]/edit', 'page');
  revalidatePath('/admin/events/[id]/preview', 'page');
  return { ok: true, message: 'Portada guardada.' };
}
