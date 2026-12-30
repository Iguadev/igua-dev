'use server';
import { z } from 'zod';
import { revalidatePath, updateTag } from 'next/cache';
import { requireMember, requireStaff } from '@/features/auth/guards';
import { projectSchema } from '@/lib/validation';
import { slugify } from '@/lib/utils';
import { rateLimit } from '@/lib/rate-limit';
import { readProjectImage } from '@/features/projects/image';
import type { FormState } from '@/components/action-form';

async function storeProjectLogo(
  member: Awaited<ReturnType<typeof requireMember>>,
  projectId: string,
  previous: string | null,
  file: unknown,
  remove: boolean,
): Promise<FormState | null> {
  const storage = member.client.storage.from('covers');
  let path: string | null = null;
  if (!remove) {
    const image = await readProjectImage(file);
    if ('error' in image) return { message: image.error };
    if (!(await rateLimit('project-logo', member.user.id))) {
      return { message: 'Intentá de nuevo en unos minutos.' };
    }

    path = `projects/${projectId}/logo/${crypto.randomUUID()}.${image.extension}`;
    const upload = await storage.upload(path, image.bytes, { contentType: image.file.type });
    if (upload.error) return { message: 'No pudimos guardar la imagen.' };
  }

  const saved = await member.client.rpc('set_project_logo', {
    p_project: projectId,
    p_path: path,
    p_previous: previous,
  });
  if (saved.error) {
    if (path) await storage.remove([path]);
    if (saved.error.message === 'STALE_LOGO') {
      return { message: 'El proyecto cambió. Actualizá la página antes de decidir.' };
    }
    return { message: 'No pudimos guardar la imagen.' };
  }

  if (previous?.startsWith(`projects/${projectId}/logo/`)) {
    await storage.remove([previous]);
  }
  return null;
}

export async function saveProject(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const parsed = projectSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return {
      message:
        'Revisá el título, una descripción de al menos 30 caracteres, los enlaces y el llamado a la acción.',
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

  const logo = form.get('project-logo');
  const wantsLogo = logo instanceof File && logo.size > 0;
  if (wantsLogo) {
    const image = await readProjectImage(logo);
    if ('error' in image) return { message: image.error };
  }

  const { data: savedId, error } = await member.client.rpc('save_project', {
    p_id: id || null,
    p_data: {
      ...data,
      slug: `${slugify(data.title).slice(0, 80)}-${crypto.randomUUID().slice(0, 8)}`,
    },
    p_technologies: tech,
  });
  if (error?.message === 'INVALID_CTA')
    return {
      message: 'Completá el texto y el enlace del botón, o dejá ambos vacíos.',
    };
  if (error || typeof savedId !== 'string')
    return {
      message: 'No pudimos guardar el proyecto. Verificá que te pertenezca e intentá nuevamente.',
    };

  if (wantsLogo) {
    const { data: project } = await member.client
      .from('projects')
      .select('logo_path')
      .eq('id', savedId)
      .eq('owner_id', member.user.id)
      .maybeSingle();
    const logoError = await storeProjectLogo(
      member,
      savedId,
      project?.logo_path ?? null,
      logo,
      false,
    );
    if (logoError) {
      updateTag('public-project');
      revalidatePath('/dashboard/projects');
      revalidatePath('/dashboard');
      revalidatePath('/projects');
      return {
        message: 'Guardamos el proyecto, pero no pudimos guardar el logo.',
      };
    }
  }

  updateTag('public-project');
  revalidatePath('/dashboard/projects');
  revalidatePath('/dashboard');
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
    const image = await readProjectImage(form.get('project-cover'));
    if ('error' in image) return { message: image.error };
    if (!(await rateLimit('project-cover', member.user.id))) {
      return { message: 'Intentá de nuevo en unos minutos.' };
    }

    path = `projects/${id.data}/${crypto.randomUUID()}.${image.extension}`;
    const upload = await storage.upload(path, image.bytes, { contentType: image.file.type });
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

  if (
    project.cover_path?.startsWith(`projects/${id.data}/`) &&
    !project.cover_path.includes('/logo/')
  ) {
    await storage.remove([project.cover_path]);
  }
  updateTag('public-project');
  revalidatePath('/dashboard/projects');
  revalidatePath('/projects');
  return { ok: true, message: 'El cambio quedó pendiente de revisión.' };
}

export async function saveProjectLogo(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const id = z.uuid().safeParse(form.get('project'));
  if (!id.success || !member.profile?.onboarded) return { message: 'Proyecto inválido.' };

  const { data: project, error } = await member.client
    .from('projects')
    .select('logo_path')
    .eq('id', id.data)
    .eq('owner_id', member.user.id)
    .maybeSingle();
  if (error || !project)
    return { message: 'No pudimos completar la acción. Revisá los datos y tus permisos.' };

  const logoError = await storeProjectLogo(
    member,
    id.data,
    project.logo_path,
    form.get('project-logo'),
    form.get('remove') === 'true',
  );
  if (logoError) return logoError;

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
