export const memberActivities = [
  { value: 'content_creation', label: 'Creación de contenido' },
  { value: 'teaching', label: 'Docencia' },
  { value: 'mentoring', label: 'Mentoría' },
  { value: 'talks_workshops', label: 'Charlas y talleres' },
  { value: 'community_organizing', label: 'Organización de comunidades' },
] as const;

export const otherActivityMaxLength = 120;
export const maxProfileActivities = 25;

export type MemberActivityValue = (typeof memberActivities)[number]['value'];
export type ProfileActivity =
  { kind: 'preset'; value: MemberActivityValue } | { kind: 'custom'; value: string };

const presetLabels = new Map<MemberActivityValue, string>(
  memberActivities.map(({ value, label }) => [value, label]),
);

function isPreset(value: string): value is MemberActivityValue {
  return memberActivities.some((activity) => activity.value === value);
}

function normalizeSpacing(value: string) {
  return value
    .normalize('NFC')
    .trim()
    .replace(/\p{Zs}+/gu, ' ');
}

export function normalizeCustomActivity(value: string): string | null {
  const spaced = normalizeSpacing(value);
  const letters = /^(?:\p{L}[\u0300-\u036f]*)+(?: (?:\p{L}[\u0300-\u036f]*)+)*$/u;
  if (!letters.test(spaced)) return null;

  const [first, ...rest] = Array.from(spaced);
  const [capital, ...expansion] = Array.from(first.toLocaleUpperCase('es'));
  const label = (capital + [...expansion, ...rest].join('').toLocaleLowerCase('es')).normalize(
    'NFC',
  );
  return Array.from(label).length <= otherActivityMaxLength ? label : null;
}

export function profileActivityKey(activity: ProfileActivity): string {
  const title =
    activity.kind === 'preset'
      ? (presetLabels.get(activity.value) ?? activity.value)
      : activity.value;
  return normalizeSpacing(title).toLocaleLowerCase('es');
}

function readActivity(value: unknown): ProfileActivity | null {
  if (!value || typeof value !== 'object' || !('kind' in value) || !('value' in value)) return null;
  if (typeof value.value !== 'string' || !value.value.trim()) return null;
  if (value.kind === 'preset' && isPreset(value.value))
    return { kind: 'preset', value: value.value };
  if (value.kind === 'custom') return { kind: 'custom', value: value.value };
  return null;
}

export function validateProfileActivities(
  value: unknown,
  savedCustomTitles: readonly string[] = [],
): ProfileActivity[] | null {
  if (!Array.isArray(value) || value.length > maxProfileActivities) return null;
  const result: ProfileActivity[] = [];
  const names = new Set<string>();

  for (const entry of value) {
    const activity = readActivity(entry);
    if (!activity) return null;
    if (activity.kind === 'custom') {
      const title = normalizeCustomActivity(activity.value);
      if (title) activity.value = title;
      else if (!savedCustomTitles.includes(activity.value)) return null;
    }
    const name = profileActivityKey(activity);
    if (names.has(name)) return null;
    names.add(name);
    result.push(activity);
  }
  return result;
}

export function decodeProfileActivities(
  activities: readonly string[],
  otherActivity: string | null | undefined,
  activityOrder?: unknown,
): ProfileActivity[] {
  if (Array.isArray(activityOrder)) {
    const ordered = activityOrder.map(readActivity);
    if (ordered.every((activity) => activity !== null)) return ordered;
  }

  const legacy: ProfileActivity[] = [];
  for (const value of new Set(activities)) {
    if (isPreset(value)) legacy.push({ kind: 'preset', value });
  }
  if (otherActivity?.trim()) {
    const custom = { kind: 'custom', value: otherActivity } as const;
    if (!legacy.some((activity) => profileActivityKey(activity) === profileActivityKey(custom))) {
      legacy.push(custom);
    }
  }
  return legacy;
}
