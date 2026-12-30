import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  requestDeletion,
  saveCommunityUpdates,
  saveProfile,
  saveProfileVisibility,
} from '../src/features/members/actions';
import { profileLinkIssue } from '../src/features/members/profile-links';
import {
  decodeProfileActivities,
  normalizeCustomActivity,
  validateProfileActivities,
} from '../src/features/members/activities';

const { rpc, savedPreferences } = vi.hoisted(() => ({ rpc: vi.fn(), savedPreferences: vi.fn() }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('@/lib/i18n/server', () => ({}));
vi.mock('@/lib/cities', () => ({ cityName: async () => 'Puerto Iguazú' }));
vi.mock('@/lib/rate-limit', () => ({ rateLimit: async () => true }));
vi.mock('@/features/auth/guards', () => ({
  requireMember: async () => ({
    user: { id: 'member' },
    profile: { onboarded: true, public_profile: true },
    client: {
      rpc,
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: savedPreferences }) }) }),
    },
  }),
}));

describe('ordered member activities', () => {
  it('normalizes letter casing, accents and spacing without accepting digits or symbols', () => {
    expect(normalizeCustomActivity('  EDICIO\u0301N  AUDIOVISUAL ')).toBe('Edición audiovisual');
    expect(normalizeCustomActivity('  CRIAÇÃO\u00a0 DE CONTEÚDO  ')).toBe('Criação de conteúdo');
    for (const invalid of ['', 'Música 2', 'Música ２', 'Música+', '😀', 'x'.repeat(121)]) {
      expect(normalizeCustomActivity(invalid)).toBeNull();
    }
  });

  it('keeps presets and normalized custom titles in the order selected', () => {
    expect(
      validateProfileActivities([
        { kind: 'custom', value: 'MÚSICA POPULAR' },
        { kind: 'preset', value: 'teaching' },
        { kind: 'custom', value: 'escritura  creativa' },
      ]),
    ).toEqual([
      { kind: 'custom', value: 'Música popular' },
      { kind: 'preset', value: 'teaching' },
      { kind: 'custom', value: 'Escritura creativa' },
    ]);
  });

  it('rejects duplicate names across presets and custom choices', () => {
    expect(
      validateProfileActivities([
        { kind: 'preset', value: 'mentoring' },
        { kind: 'custom', value: ' MENTORI\u0301A ' },
      ]),
    ).toBeNull();
    expect(
      validateProfileActivities([
        { kind: 'custom', value: 'EDICIÓN AUDIOVISUAL' },
        { kind: 'custom', value: 'edición  audiovisual' },
      ]),
    ).toBeNull();
  });

  it('keeps legacy titles as stored and distinguishes explicit clearing from legacy fallback', () => {
    const title = 'Diseño 3D + arte';
    const saved = decodeProfileActivities(['mentoring'], title, null);
    expect(saved).toEqual([
      { kind: 'preset', value: 'mentoring' },
      { kind: 'custom', value: title },
    ]);
    expect(validateProfileActivities(saved)).toBeNull();
    expect(validateProfileActivities(saved, [title])).toEqual(saved);
    expect(decodeProfileActivities(['mentoring'], title, [])).toEqual([]);
  });
});

describe('profile saves before the ordered activities migration', () => {
  beforeEach(() => {
    rpc.mockReset();
    rpc.mockResolvedValueOnce({ error: { code: 'PGRST202' } });
    savedPreferences.mockReset();
  });

  function profileForm(activities: unknown) {
    const form = new FormData();
    for (const [key, value] of Object.entries({
      activity_order: JSON.stringify(activities),
      display_name: 'Test',
      city: 'Puerto Iguazú',
      country: 'AR',
      experience: 'starting',
      bio: '',
    }))
      form.set(key, value);
    return form;
  }

  it.each([
    { activities: [], other_activity: '' },
    { activities: ['teaching'], other_activity: 'Diseño 3D + arte' },
  ])('uses the legacy RPC for unchanged preferences $activities', async (preferences) => {
    savedPreferences.mockResolvedValue({ data: preferences });
    rpc.mockResolvedValueOnce({ error: null });
    const form = profileForm(
      decodeProfileActivities(preferences.activities, preferences.other_activity),
    );
    await expect(saveProfile({}, form)).resolves.toMatchObject({ ok: true });
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(Object.keys(rpc.mock.calls[0][1])).toEqual([
      'p_data',
      'p_interests',
      'p_activity_order',
    ]);
    expect(Object.keys(rpc.mock.calls[1][1])).toEqual(['p_data', 'p_interests']);
    expect(rpc.mock.calls[0][1].p_data).not.toHaveProperty('public_profile');
    expect(rpc.mock.calls[1][1].p_data).toHaveProperty('public_profile', true);
  });

  it('does not write a changed order to the legacy RPC', async () => {
    savedPreferences.mockResolvedValue({
      data: { activities: ['mentoring', 'teaching'], other_activity: '' },
    });
    const form = profileForm([
      { kind: 'preset', value: 'teaching' },
      { kind: 'preset', value: 'mentoring' },
    ]);
    await expect(saveProfile({}, form)).resolves.toMatchObject({
      message: 'Guardá tus actividades cuando esta versión del perfil esté disponible.',
    });
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});

describe('independent profile visibility', () => {
  beforeEach(() => rpc.mockReset());

  it('calls the one-field RPC and rejects non-boolean submissions', async () => {
    const form = new FormData();
    form.set('public_profile', 'on');
    await expect(saveProfileVisibility({}, form)).resolves.toMatchObject({
      message: 'Elegí si querés que tu perfil sea público o privado.',
    });
    expect(rpc).not.toHaveBeenCalled();

    rpc.mockResolvedValueOnce({ error: null });
    form.set('public_profile', 'false');
    await expect(saveProfileVisibility({}, form)).resolves.toMatchObject({ ok: true });
    expect(rpc).toHaveBeenCalledExactlyOnceWith('set_profile_visibility', {
      p_public_profile: false,
    });
  });
});

describe('profile links during onboarding and editing', () => {
  it('accepts optional links and identifies the first invalid field', () => {
    const data = new FormData();
    expect(profileLinkIssue(data)).toBeNull();
    data.set('github_url', 'https://example.org/github.com');
    data.set('website', 'ftp://example.org');
    expect(profileLinkIssue(data)?.field).toBe('github_url');
    data.set('github_url', 'https://github.com/example');
    expect(profileLinkIssue(data)?.field).toBe('website');
    data.set('website', 'https://example.org');
    data.set('linkedin_url', 'https://');
    expect(profileLinkIssue(data)?.field).toBe('linkedin_url');
    data.set('linkedin_url', '');
    expect(profileLinkIssue(data)).toBeNull();
  });
});

describe('member account preferences', () => {
  beforeEach(() => rpc.mockReset());

  it.each([true, false])('changes only the updates preference to %s', async (enabled) => {
    const form = new FormData();
    form.set('preferences', 'community-updates');
    form.set('public_profile', 'true');
    if (enabled) form.set('updates', 'on');
    rpc.mockResolvedValueOnce({ error: null });
    await expect(saveCommunityUpdates({}, form)).resolves.toMatchObject({ ok: true });
    expect(rpc).toHaveBeenCalledExactlyOnceWith('set_community_updates', { p_updates: enabled });
  });

  it('directs members to the profile editor if the preference RPC is unavailable', async () => {
    const form = new FormData();
    form.set('preferences', 'community-updates');
    rpc.mockResolvedValueOnce({ error: { code: 'PGRST202' } });
    await expect(saveCommunityUpdates({}, form)).resolves.toEqual({
      message: 'Por ahora, guardá esta preferencia desde la pestaña Perfil.',
    });
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it('requires explicit confirmation to request deletion', async () => {
    const form = new FormData();
    await expect(requestDeletion({}, form)).resolves.toEqual({
      message: 'Confirmá que querés solicitar la eliminación.',
    });
    expect(rpc).not.toHaveBeenCalled();
    form.set('confirm', 'on');
    rpc.mockResolvedValueOnce({ error: null });
    await expect(requestDeletion({}, form)).resolves.toMatchObject({ ok: true });
    expect(rpc).toHaveBeenCalledExactlyOnceWith('request_deletion');
  });
});
