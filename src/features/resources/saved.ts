import 'server-only';
import { cache } from 'react';
import { identity } from '@/features/auth/guards';

export const savedResources = cache(async () => {
  const member = await identity();
  if (!member) return { status: 'guest', ids: [] } as const;

  const { data, error } = await member.client
    .from('member_saved_resources')
    .select('resource_id')
    .eq('member_id', member.user.id)
    .order('created_at', { ascending: false })
    .order('resource_id');

  if (error) return { status: 'unavailable', ids: [] } as const;
  return {
    status: 'available',
    ids: (data ?? []).map(({ resource_id }) => resource_id as string),
  } as const;
});
