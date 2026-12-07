'use server';
import { z } from 'zod';
import { revalidatePath, updateTag } from 'next/cache';
import { requireMember, requireStaff } from '@/features/auth/guards';
import { projectSchema } from '@/lib/validation';
import { slugify } from '@/lib/utils';
import { rateLimit } from '@/lib/rate-limit';
import { isAvatarFile } from '@/features/members/avatar';
import type { FormState } from '@/components/action-form';
export async function saveProject(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const parsed = projectSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return {
      message: 'Revisá el título, una descripción de al menos 30 caracteres y los enlaces.',
    };
  if (!member.profile?.onboarded)
    return { message: 'Completá tu perfil antes de enviar un proyecto.' };
  const id = form.get('id');
  if (id && !z.uuid().safeParse(id).success) return { message: 'Proyecto inválido.' };
  if (!(await rateLimit('project', member.user.id)))
    return { message: 'Intentá de nuevo en unos minutos.' };
  const { technologies, ...data } = parsed.data;
  const tech = technologies
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  if (tech.length > 15 || tech.some((t) => t.length > 40))
    return { message: 'Usá hasta 15 tecnologías, de hasta 40 caracteres cada una.' };
  const { error } = await member.client.rpc('save_project', {
    p_id: id || null,
    p_data: {
      ...data,
      slug: `${slugify(data.title).slice(0, 80)}-${crypto.randomUUID().slice(0, 8)}`,
    },
    p_technologies: tech,
  });
  if (error)
    return {
      message: 'No pudimos guardar el proyecto. Verificá que te pertenezca e intentá nuevamente.',
    };
  updateTag('public-project');
  revalidatePath('/dashboard/projects');
  revalidatePath('/projects');
  return {
    ok: true,
    message:
      'Guardamos el proyecto para revisión. Si elegiste visibilidad pública, se mostrará cuando sea aprobado.',
  };
}

export async function reviewProject(_state: FormState, form: FormData): Promise<FormState> {
  const admin = await requireStaff(true);
  const parsed = z
    .object({
      id: z.uuid(),
      status: z.enum(['published', 'rejected']),
      revision: z.iso.datetime({ offset: true }),
      reason: z.string().trim().max(1000),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { message: 'Datos inválidos.' };
  const { id, status, revision, reason } = parsed.data;
  if (status === 'rejected' && !reason) return { message: 'Escribí el motivo del rechazo.' };
  const { error } = await admin.client.rpc('moderate_project', {
    p_id: id,
    p_status: status,
    p_revision: revision,
    p_reason: reason,
  });
  if (error?.message === 'RATE_LIMITED') return { message: 'Intentá de nuevo en unos minutos.' };
  if (error?.message === 'STALE_REVIEW')
    return { message: 'El proyecto cambió. Actualizá la página antes de decidir.' };
  if (error?.message === 'REPOSITORY_PUBLISHED')
    return { message: 'Ya hay un proyecto público aprobado para este repositorio de GitHub.' };
  if (error) return { message: 'No pudimos completar la acción. Revisá los datos y tus permisos.' };
  updateTag('public-project');
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Cambio guardado.' };
}

export async function saveProjectCover(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const id = z.uuid().safeParse(form.get('project'));
  if (!id.success || !member.profile?.onboarded) return { message: 'Proyecto inválido.' };

  const { data: project, error } = await member.client
    .from('projects')
    .select('cover_path')
    .eq('id', id.data)
    .eq('owner_id', member.user.id)
    .maybeSingle();
  if (error || !project)
    return { message: 'No pudimos completar la acción. Revisá los datos y tus permisos.' };

  const storage = member.client.storage.from('covers');
  let path: string | null = null;
  if (form.get('remove') !== 'true') {
    const file = form.get('project-cover');
    if (!isAvatarFile(file)) return { message: 'Elegí una imagen PNG, JPG o WebP de hasta 2 MB.' };
    if (!(await rateLimit('project-cover', member.user.id))) {
      return { message: 'Intentá de nuevo en unos minutos.' };
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const signatures = {
      'image/jpeg': {
        extension: 'jpg',
        valid: bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
      },
      'image/png': {
        extension: 'png',
        valid: bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71,
      },
      'image/webp': {
        extension: 'webp',
        valid:
          String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
          String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP',
      },
    };
    const signature = signatures[file.type as keyof typeof signatures];
    if (!signature?.valid) return { message: 'El archivo no coincide con el formato de imagen.' };

    path = `projects/${id.data}/${crypto.randomUUID()}.${signature.extension}`;
    const upload = await storage.upload(path, bytes, { contentType: file.type });
    if (upload.error) return { message: 'No pudimos guardar la imagen.' };
  }

  const saved = await member.client.rpc('set_project_cover', {
    p_project: id.data,
    p_path: path,
    p_previous: project.cover_path,
  });
  if (saved.error) {
    if (path) await storage.remove([path]);
    if (saved.error.message === 'STALE_COVER') {
      return { message: 'El proyecto cambió. Actualizá la página antes de decidir.' };
    }
    return { message: 'No pudimos guardar la imagen.' };
  }

  if (project.cover_path?.startsWith(`projects/${id.data}/`)) {
    await storage.remove([project.cover_path]);
  }
  updateTag('public-project');
  revalidatePath('/dashboard/projects');
  revalidatePath('/projects');
  return { ok: true, message: 'El cambio quedó pendiente de revisión.' };
}

export async function changeProjectTeam(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const parsed = z
    .object({
      project: z.uuid(),
      operation: z.enum(['invite', 'remove', 'accept', 'decline', 'leave']),
      member: z.preprocess(
        (value) => (typeof value === 'string' ? value.trim() : value),
        z.uuid().optional(),
      ),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { message: 'Revisá el código de integrante.' };
  const { project, operation } = parsed.data;
  let target = member.user.id;
  if (operation === 'invite' || operation === 'remove') {
    const { data, error } = await member.client
      .from('projects')
      .select('owner_id')
      .eq('id', project)
      .maybeSingle();
    if (error || !data || (data.owner_id !== member.user.id && !member.roles.includes('admin')))
      return { message: 'No pudimos completar la acción. Revisá los datos y tus permisos.' };
    if (!parsed.data.member || parsed.data.member.toLowerCase() === data.owner_id)
      return { message: 'Revisá el código de integrante.' };
    target = parsed.data.member;
  }
  const { error } = await member.client.rpc('manage_project_team', {
    p_project: project,
    p_member: target,
    p_operation: operation,
  });
  if (error?.message === 'MEMBER_UNAVAILABLE')
    return { message: 'No encontramos un perfil completo con ese código.' };
  if (error?.message === 'INVITATION_UNAVAILABLE')
    return { message: 'Esta invitación ya no está disponible.' };
  if (error?.message === 'RATE_LIMITED') return { message: 'Intentá de nuevo en unos minutos.' };
  if (error) return { message: 'No pudimos completar la acción. Revisá los datos y tus permisos.' };
  revalidatePath('/dashboard/projects');
  revalidatePath('/admin/projects');
  return {
    ok: true,
    message: operation === 'invite' ? 'Invitación guardada.' : 'Cambio guardado.',
  };
}
