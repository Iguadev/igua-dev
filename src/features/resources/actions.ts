'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import type { FormState } from '@/components/action-form';
import { requireMember } from '@/features/auth/guards';
import { resourceCatalog } from '@/lib/data';

const saveRequest = z.object({
  resourceId: z
    .string()
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  intent: z.enum(['save', 'remove']),
});

export async function setResourceSaved(_previous: FormState, form: FormData): Promise<FormState> {
  const member = await requireMember();
  const input = saveRequest.safeParse({
    resourceId: form.get('resource_id'),
    intent: form.get('intent'),
  });
  const errorState = { message: 'No pudimos actualizar tus recursos guardados.' };
  if (!input.success) return errorState;

  const { intent, resourceId } = input.data;
  const { client, user } = member;
  let result;
  if (intent === 'save') {
    const resources = await resourceCatalog().catch(() => null);
    if (!resources?.some(({ id }) => id === resourceId)) return errorState;
    result = await client
      .from('member_saved_resources')
      .upsert(
        { member_id: user.id, resource_id: resourceId },
        { onConflict: 'member_id,resource_id', ignoreDuplicates: true },
      );
  } else {
    result = await client
      .from('member_saved_resources')
      .delete()
      .eq('member_id', user.id)
      .eq('resource_id', resourceId);
  }
  if (result.error) return errorState;

  revalidatePath('/recursos');
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/resources');
  revalidatePath('/dashboard/courses');
  revalidatePath('/dashboard/courses/[id]', 'page');
  return {
    ok: true,
    message: intent === 'save' ? 'Recurso guardado.' : 'Recurso quitado de tus guardados.',
  };
}
