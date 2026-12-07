'use server';
import { revalidatePath } from 'next/cache';
import { redirect, RedirectType } from 'next/navigation';
import { requireMember } from '@/features/auth/guards';
import { memberDestination } from '@/features/auth/destination';
import { getI18n } from '@/lib/i18n/server';
import { profileSchema } from '@/lib/validation';
import { cityName } from '@/lib/cities';
import { savedCountryCode } from '@/lib/countries';
import { rateLimit } from '@/lib/rate-limit';
import { isAvatarFile } from '@/features/members/avatar';
import {
  decodeProfileActivities,
  profileActivityKey,
  validateProfileActivities,
  type ProfileActivity,
} from '@/features/members/activities';
import type { FormState } from '@/components/action-form';

const invalidActivities =
  'Revisá las actividades. Usá solo letras y espacios, sin repetir nombres.';
const pendingDeletion =
  'Tu perfil seguirá privado mientras se procesa la solicitud de eliminación.';

export async function saveProfile(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const hasVisibilityChoice =
    !member.profile?.onboarded ||
    form.has('profile_visibility_choice') ||
    form.has('public_profile');
  const activityField = form.get('activity_order');
  let activityOrder: ProfileActivity[] | undefined;
  if (activityField !== null) {
    if (typeof activityField !== 'string') return { message: invalidActivities };
    let draft: unknown;
    try {
      draft = JSON.parse(activityField);
    } catch {
      return { message: invalidActivities };
    }
    let validated = validateProfileActivities(draft);
    if (!validated && Array.isArray(draft)) {
      const { data: previous } = await member.client
        .from('member_preferences')
        .select('*')
        .eq('member_id', member.user.id)
        .maybeSingle();
      if (previous) {
        const titles = decodeProfileActivities(
          previous.activities,
          previous.other_activity,
          previous.activity_order,
        ).flatMap((activity) => (activity.kind === 'custom' ? [activity.value] : []));
        validated = validateProfileActivities(draft, titles);
      }
    }
    if (!validated) return { message: invalidActivities };
    activityOrder = validated;
  }

  const parsed = profileSchema.safeParse({
    ...Object.fromEntries(form),
    public_profile: form.get('public_profile') === 'on',
    updates: form.get('updates') === 'on',
    interests: form.getAll('interests'),
    activities:
      activityOrder === undefined && (form.has('other_activity') || form.has('activities'))
        ? form.getAll('activities')
        : undefined,
    other_activity:
      activityOrder === undefined ? (form.get('other_activity') ?? undefined) : undefined,
  });
  if (
    !parsed.success &&
    parsed.error.issues.some(({ path }) => path[0] === 'activities' || path[0] === 'other_activity')
  )
    return {
      message: 'Revisá las actividades elegidas. Otra actividad admite hasta 120 caracteres.',
    };
  if (!parsed.success)
    return {
      message:
        'Completá tu nombre, ciudad y país. Usá enlaces válidos y una bio de hasta 500 caracteres.',
    };
  if (!(await rateLimit('profile', member.user.id)))
    return { message: 'Esperá unos minutos antes de volver a guardar.' };
  const { interests, public_profile, ...profile } = parsed.data;
  const canonicalCity = await cityName(profile.country, profile.city);
  if (canonicalCity) {
    profile.city = canonicalCity;
  } else {
    // Earlier profiles allowed a free-text city. Keep it only with its original country.
    const { data } =
      member.profile?.city === profile.city
        ? await member.client
            .from('member_preferences')
            .select('country')
            .eq('member_id', member.user.id)
            .maybeSingle()
        : { data: null };
    if (savedCountryCode(data?.country) !== profile.country)
      return { message: 'Elegí una ciudad del país seleccionado.' };
  }
  const args = {
    p_data: hasVisibilityChoice ? { ...profile, public_profile } : profile,
    p_interests: interests,
  };
  let { error } = await member.client.rpc(
    'save_profile',
    activityOrder === undefined ? args : { ...args, p_activity_order: activityOrder },
  );
  if (activityOrder !== undefined && error?.code === 'PGRST202') {
    // Older installations can save the rest of the profile when the activities did not change.
    const { data: previous } = await member.client
      .from('member_preferences')
      .select('activities,other_activity,deletion_requested_at')
      .eq('member_id', member.user.id)
      .maybeSingle();
    const saved = previous && decodeProfileActivities(previous.activities, previous.other_activity);
    const unchanged =
      saved?.length === activityOrder.length &&
      saved.every((activity, index) => {
        const next = activityOrder[index];
        return (
          activity.kind === next.kind && profileActivityKey(activity) === profileActivityKey(next)
        );
      });
    if (!unchanged)
      return { message: 'Guardá tus actividades cuando esta versión del perfil esté disponible.' };
    if (hasVisibilityChoice && public_profile && previous?.deletion_requested_at) {
      return { message: pendingDeletion };
    }
    ({ error } = await member.client.rpc('save_profile', {
      ...args,
      p_data: {
        ...args.p_data,
        public_profile: hasVisibilityChoice
          ? public_profile
          : Boolean(member.profile?.public_profile),
      },
    }));
  }
  if (error?.message === 'INVALID_ACTIVITY_ORDER') return { message: invalidActivities };
  if (error?.message === 'PROFILE_DELETION_REQUESTED') return { message: pendingDeletion };
  if (error) return { message: 'No pudimos guardar tu perfil. Intentá de nuevo.' };
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/members');
  if (!member.profile?.onboarded)
    redirect(
      memberDestination((await getI18n()).language, form.get('next'), true),
      RedirectType.replace,
    );
  return {
    ok: true,
    message: 'Guardamos tu perfil.',
  };
}

export async function saveProfileVisibility(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const value = form.get('public_profile');
  if (value !== 'true' && value !== 'false') {
    return { message: 'Elegí si querés que tu perfil sea público o privado.' };
  }
  if (!member.profile?.onboarded) {
    return { message: 'Completá tu perfil antes de cambiar su visibilidad.' };
  }
  if (!(await rateLimit('profile', member.user.id))) {
    return { message: 'Esperá unos minutos antes de volver a guardar.' };
  }

  const { error } = await member.client.rpc('set_profile_visibility', {
    p_public_profile: value === 'true',
  });
  if (error?.code === 'PGRST202') {
    return { message: 'Esta versión todavía no permite cambiar la visibilidad.' };
  }
  if (error?.message === 'PROFILE_DELETION_REQUESTED') return { message: pendingDeletion };
  if (error) {
    return { message: 'No pudimos cambiar la visibilidad del perfil. Intentá de nuevo.' };
  }

  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard/settings');
  revalidatePath('/members');
  return { ok: true, message: 'Visibilidad actualizada.' };
}

export async function saveCommunityUpdates(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  if (!member.profile?.onboarded || form.get('preferences') !== 'community-updates') {
    return { message: 'No pudimos guardar tu preferencia. Intentá de nuevo.' };
  }

  const { error } = await member.client.rpc('set_community_updates', {
    p_updates: form.get('updates') === 'on',
  });
  if (error?.code === 'PGRST202') {
    return { message: 'Por ahora, guardá esta preferencia desde la pestaña Perfil.' };
  }
  if (error) return { message: 'No pudimos guardar tu preferencia. Intentá de nuevo.' };

  revalidatePath('/dashboard/settings');
  return { ok: true, message: 'Guardamos tu preferencia de novedades.' };
}

export async function requestDeletion(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  if (form.get('confirm') !== 'on')
    return { message: 'Confirmá que querés solicitar la eliminación.' };
  const { error } = await member.client.rpc('request_deletion');
  if (error) return { message: 'No pudimos registrar tu solicitud. Intentá de nuevo.' };
  revalidatePath('/dashboard/settings');
  revalidatePath('/dashboard/profile');
  revalidatePath('/members');
  return {
    ok: true,
    message:
      'Registramos tu solicitud y ocultamos tu perfil público. La organización debe completar la eliminación de tu cuenta.',
  };
}
export async function uploadAvatar(_state: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const file = form.get('avatar');
  if (!isAvatarFile(file)) return { message: 'Elegí una imagen PNG, JPG o WebP de hasta 2 MB.' };
  if (!(await rateLimit('avatar', member.user.id)))
    return { message: 'Intentá de nuevo más tarde.' };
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
  if (!valid) return { message: 'El archivo no coincide con el formato de imagen.' };
  const ext = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp';
  const path = `${member.user.id}/avatar.${ext}`;
  const { error } = await member.client.storage
    .from('avatars')
    .upload(path, bytes, { contentType: file.type, upsert: true });
  if (error) return { message: 'No pudimos guardar la imagen.' };
  const saved = await member.client.rpc('set_avatar', { p_path: path });
  if (saved.error) return { message: 'No pudimos asociar la imagen a tu perfil.' };
  revalidatePath('/dashboard/profile');
  revalidatePath('/dashboard/settings');
  return { ok: true, message: 'Guardamos tu imagen en tu espacio privado.' };
}
