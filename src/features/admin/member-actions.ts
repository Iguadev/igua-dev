'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { FormState } from '@/components/action-form';
import { requireStaff } from '@/features/auth/guards';
import { isCountryCode } from '@/lib/countries';
import { languagePath, languages } from '@/lib/i18n/routing';
import { profileSchema } from '@/lib/validation';
import { accountStatus, memberRole } from './member-accounts';

const adminProfile = profileSchema
  .pick({ experience: true, bio: true, github_url: true, linkedin_url: true, website: true })
  .extend({
    id: z.uuid(),
    display_name: z.string().trim().max(80),
    city: z.string().trim().max(100),
    country: z.string().refine((value) => !value || isCountryCode(value)),
  })
  .refine(
    ({ github_url, linkedin_url, website }) =>
      (!github_url || github_url.startsWith('https://github.com/')) &&
      [github_url, linkedin_url, website].every((url) => url.length <= 500),
  );

function refreshMember(id: string) {
  for (const language of languages) {
    revalidatePath(languagePath(language, '/admin/members'));
    revalidatePath(languagePath(language, `/admin/members/${id}`));
  }
}

export async function updateMemberProfile(_state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireStaff(true);
  const parsed = adminProfile.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { message: 'Revisá los datos del perfil.' };
  const { id, country, ...profile } = parsed.data;
  const { error } = await admin.client.rpc('admin_update_member_profile', {
    p_member: id,
    p_data: country ? { ...profile, country } : profile,
  });
  if (error) return { message: 'No pudimos guardar los cambios.' };
  refreshMember(id);
  return { ok: true, message: 'Perfil actualizado.' };
}

export async function updateMemberRole(_state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireStaff(true);
  const parsed = z.object({ id: z.uuid(), role: memberRole }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { message: 'Elegí un rol válido.' };
  const { id, role } = parsed.data;
  const { error } = await admin.client.rpc('set_member_role', { p_member: id, p_role: role });
  if (error?.message === 'SELF_DEMOTION_DISABLED' || error?.message === 'LAST_ACTIVE_ADMIN') {
    return {
      message: 'No podés quitar el acceso al último administrador activo ni bajar tu propio rol.',
    };
  }
  if (error) return { message: 'No pudimos guardar los cambios.' };
  refreshMember(id);
  return { ok: true, message: 'Rol actualizado.' };
}

export async function updateMemberStatus(_state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireStaff(true);
  const parsed = z
    .object({ id: z.uuid(), status: accountStatus, reason: z.string().trim().min(3).max(500) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { message: 'Elegí un estado e ingresá el motivo del cambio.' };

  const { id, status, reason } = parsed.data;
  let until: string | null = null;
  if (status === 'suspended') {
    const local = z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
      .safeParse(form.get('until'));
    const dated =
      local.success && z.iso.datetime({ offset: true }).safeParse(`${local.data}:00-03:00`);
    if (!dated || !dated.success || Date.parse(dated.data) <= Date.now()) {
      return { message: 'Elegí una fecha y hora futura para finalizar la suspensión.' };
    }
    until = dated.data;
  }

  const { error } = await admin.client.rpc('admin_set_member_status', {
    p_member: id,
    p_status: status,
    p_until: until,
    p_reason: reason,
  });
  if (error?.message === 'SELF_RESTRICTION_DISABLED' || error?.message === 'LAST_ACTIVE_ADMIN') {
    return { message: 'No podés restringir tu cuenta ni la del último administrador activo.' };
  }
  if (error) return { message: 'No pudimos guardar los cambios.' };
  refreshMember(id);
  return { ok: true, message: 'Estado de la cuenta actualizado.' };
}
