import 'server-only';
import { cache } from 'react';
import type { requireMember } from '@/features/auth/guards';

type Member = Awaited<ReturnType<typeof requireMember>>;

type Preferences = {
  country: string | null;
  activities: string[];
  other_activity: string | null;
  activity_order?: unknown;
  updates: boolean;
  deletion_requested_at: string | null;
};

export const getSettingsPreferences = cache(async (member: Member) => {
  // Older databases don't have activity_order. Read the available preference columns.
  const { data } = await member.client
    .from('member_preferences')
    .select('*')
    .eq('member_id', member.user.id)
    .single<Preferences>();
  return data;
});

export const profileInterests = cache(async (member: Member) => {
  const [interests, selected] = await Promise.all([
    member.client
      .from('interests')
      .select('id,name')
      .order('name')
      .overrideTypes<{ id: string; name: string }[], { merge: false }>(),
    member.client
      .from('member_interests')
      .select('interest_id')
      .eq('member_id', member.user.id)
      .overrideTypes<{ interest_id: string }[], { merge: false }>(),
  ]);
  if (interests.error || selected.error) return null;
  const ids = new Set(selected.data.map(({ interest_id }) => interest_id));
  return interests.data.map(({ id, name }) => ({ id, name, selected: ids.has(id) }));
});

export function experienceOptions(t: (key: string) => string) {
  return [
    { value: 'starting', label: t('Estoy empezando') },
    { value: 'student', label: t('Estudiante') },
    { value: 'junior', label: 'Junior' },
    { value: 'mid', label: t('Intermedia') },
    { value: 'senior', label: t('Avanzada') },
  ];
}
