import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { signInWithPollar } from '@/features/auth/actions';
import { memberDestination } from '@/features/auth/destination';
import { siteUrl } from '@/lib/env';

const {
  generateLink,
  verifyOtp,
  redirect,
  rateLimit,
  rpc,
  profile,
  preferences,
  sessionActive,
  signOut,
} = vi.hoisted(() => ({
  generateLink: vi.fn(),
  verifyOtp: vi.fn(),
  signOut: vi.fn(),
  redirect: vi.fn((path: string) => {
    throw new Error(`Redirected to ${path}`);
  }),
  rateLimit: vi.fn(),
  rpc: vi.fn(),
  profile: vi.fn(),
  preferences: vi.fn(),
  sessionActive: vi.fn(),
}));

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', () => ({ redirect, RedirectType: { replace: 'replace' } }));
vi.mock('@/lib/i18n/server', () => ({ getI18n: async () => ({ language: 'en' }) }));
vi.mock('@/lib/rate-limit', () => ({ rateLimit }));
vi.mock('@/lib/supabase/server', () => ({
  db: async () => ({
    auth: { verifyOtp, signOut },
    rpc: sessionActive,
    from: (table: string) => ({
      select: () => ({
        eq: (_column: string, id: string) => ({
          single: profile,
          maybeSingle: () => preferences(table, id),
        }),
      }),
    }),
  }),
}));
vi.mock('@/lib/supabase/service', () => ({
  serviceDb: () => ({ auth: { admin: { generateLink } }, rpc }),
}));

const credentials = { accessToken: 'pollar-token', proof: 'pollar.dpop.proof' };
const email = 'member@example.com';
const alias = 'internal-only@pollar.invalid';
const accountId = '11111111-1111-4111-8111-111111111111';
const userId = '22222222-2222-4222-8222-222222222222';
const stellarAddress = `G${'A'.repeat(55)}`;
const pollarFetch = vi.fn();
const missingServiceCheck = {
  code: 'PGRST202',
  message: 'Could not find the function public.account_can_sign_in(p_member) in the schema cache',
};
const missingSessionCheck = {
  code: 'PGRST202',
  message:
    'Could not find the function public.account_session_active without parameters in the schema cache',
};

function pollarProfile(providers: Record<string, unknown>) {
  return Response.json({
    success: true,
    code: 'SDK_SESSION_RESUMED',
    content: { mail: email, providers },
  });
}

function resolveAs(loginEmail: string, onboarded = false, linkedUserId: string | null = userId) {
  rpc.mockImplementation((method: string) =>
    method === 'resolve_pollar_account'
      ? {
          single: async () => ({
            data: { account_id: accountId, email: loginEmail, user_id: linkedUserId },
          }),
        }
      : Promise.resolve({ data: true, error: null }),
  );
  profile.mockResolvedValue({ data: { onboarded } });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv('NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY', 'pub_testnet_example');
  vi.stubGlobal('fetch', pollarFetch);
  rateLimit.mockResolvedValue(true);
  generateLink.mockResolvedValue({
    data: { properties: { hashed_token: 'internal-token' }, user: { id: userId } },
  });
  verifyOtp.mockResolvedValue({ data: { session: { user: { id: userId } } }, error: null });
  sessionActive.mockResolvedValue({ data: true, error: null });
  preferences.mockResolvedValue({ data: { member_id: userId }, error: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('Pollar session exchange', () => {
  it('rejects an inactive linked member before generating a Supabase credential', async () => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias);
    const resolveAccount = rpc.getMockImplementation();
    rpc.mockImplementation((method: string) =>
      method === 'account_can_sign_in'
        ? Promise.resolve({ data: false })
        : resolveAccount?.(method),
    );

    await expect(signInWithPollar(credentials, '/en/dashboard')).resolves.toEqual({
      status: 'error',
    });
    expect(generateLink).not.toHaveBeenCalled();
  });

  it('discards the local session when access changes during the sign-in exchange', async () => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias);
    sessionActive.mockResolvedValue({ data: false });

    await expect(signInWithPollar(credentials, '/en/dashboard')).resolves.toEqual({
      status: 'error',
    });
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
    expect(profile).not.toHaveBeenCalled();
  });

  it.each([userId, null])(
    'accepts a verified account in the legacy schema for a binding of %s',
    async (binding) => {
      pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
      resolveAs(alias, true, binding);
      const resolveAccount = rpc.getMockImplementation();
      rpc.mockImplementation((method: string) =>
        method === 'account_can_sign_in'
          ? Promise.resolve({ error: missingServiceCheck })
          : resolveAccount?.(method),
      );
      sessionActive.mockResolvedValue({ data: null, error: missingSessionCheck });

      await expect(signInWithPollar(credentials, '/en/admin')).rejects.toThrow(
        'Redirected to /en/admin',
      );
      expect(rpc).toHaveBeenLastCalledWith('account_can_sign_in', { p_member: userId });
      expect(preferences).toHaveBeenCalledWith('member_preferences', userId);
      expect(signOut).not.toHaveBeenCalled();
    },
  );

  it('uses the authenticated preferences row when both checks lack the account state column', async () => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias, true);
    const resolveAccount = rpc.getMockImplementation();
    const error = { code: '42703', message: 'column s.status does not exist' };
    rpc.mockImplementation((method: string) =>
      method === 'account_can_sign_in' ? Promise.resolve({ error }) : resolveAccount?.(method),
    );
    sessionActive.mockResolvedValue({ error });

    await expect(signInWithPollar(credentials, '/en/admin')).rejects.toThrow(
      'Redirected to /en/admin',
    );
    expect(preferences).toHaveBeenCalledWith('member_preferences', userId);
  });

  it('discards the session when the legacy fallback cannot read the member’s preferences', async () => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias);
    const resolveAccount = rpc.getMockImplementation();
    rpc.mockImplementation((method: string) =>
      method === 'account_can_sign_in'
        ? Promise.resolve({ error: missingServiceCheck })
        : resolveAccount?.(method),
    );
    sessionActive.mockResolvedValue({ error: missingSessionCheck });
    preferences.mockResolvedValue({ data: null, error: null });

    await expect(signInWithPollar(credentials, '/en/admin')).resolves.toEqual({ status: 'error' });
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('honors a current denial from Supabase when its session check is missing', async () => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias);
    const resolveAccount = rpc.getMockImplementation();
    const access = vi
      .fn()
      .mockResolvedValueOnce({ data: true })
      .mockResolvedValueOnce({ data: false });
    rpc.mockImplementation((method: string) =>
      method === 'account_can_sign_in' ? access() : resolveAccount?.(method),
    );
    sessionActive.mockResolvedValue({ error: missingSessionCheck });

    await expect(signInWithPollar(credentials, '/en/admin')).resolves.toEqual({ status: 'error' });
    expect(preferences).not.toHaveBeenCalled();
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it.each([
    { code: '42501', message: 'permission denied for function account_session_active' },
    { code: '42703', message: 'column s.unrelated does not exist' },
    {
      code: 'PGRST202',
      message: 'Could not find the function public.other without parameters in the schema cache',
    },
  ])('denies unexpected errors from the session check ($code)', async (error) => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias);
    sessionActive.mockResolvedValue({ error });

    await expect(signInWithPollar(credentials, '/en/admin')).resolves.toEqual({ status: 'error' });
    expect(preferences).not.toHaveBeenCalled();
    expect(signOut).toHaveBeenCalledWith({ scope: 'local' });
  });

  it('allows the exchange for an unbound account when the checks are installed', async () => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias, false, null);
    const resolveAccount = rpc.getMockImplementation();
    rpc.mockImplementation((method: string) =>
      method === 'account_can_sign_in'
        ? Promise.resolve({ data: false, error: null })
        : resolveAccount?.(method),
    );

    await expect(signInWithPollar(credentials, '/en/dashboard')).rejects.toThrow(
      'Redirected to /en/dashboard/profile',
    );
    expect(verifyOtp).toHaveBeenCalledOnce();
  });

  it.each([
    { providers: { google: { id: 'g-id' } }, identity: 'google:g-id', verifiedEmail: null },
    { providers: { github: { id: 12345 } }, identity: 'github:12345', verifiedEmail: null },
    {
      providers: { wallet: { address: stellarAddress } },
      identity: `stellar:${stellarAddress}`,
      verifiedEmail: null,
    },
    { providers: { email: { address: email } }, identity: `email:${email}`, verifiedEmail: email },
  ])(
    'opens a session and starts profile setup after $identity',
    async ({ providers, identity, verifiedEmail }) => {
      pollarFetch.mockResolvedValue(pollarProfile(providers));
      resolveAs(verifiedEmail ?? alias);

      await expect(signInWithPollar(credentials, '/en/dashboard')).rejects.toThrow(
        'Redirected to /en/dashboard/profile',
      );
      expect(pollarFetch).toHaveBeenCalledWith(
        'https://sdk.api.pollar.xyz/v3/auth/session/resume',
        expect.objectContaining({
          headers: {
            Authorization: 'DPoP pollar-token',
            DPoP: 'pollar.dpop.proof',
            Origin: siteUrl,
            'x-pollar-api-key': 'pub_testnet_example',
          },
        }),
      );
      expect(rpc).toHaveBeenCalledWith('resolve_pollar_account', {
        p_keys: [createHash('sha256').update(`pollar:${identity}`).digest('hex')],
        p_verified_email: verifiedEmail,
      });
      expect(generateLink).toHaveBeenCalledWith({
        type: 'magiclink',
        email: verifiedEmail ?? alias,
      });
      expect(rpc).toHaveBeenCalledWith('bind_pollar_account', {
        p_account_id: accountId,
        p_user_id: userId,
      });
      expect(verifyOtp).toHaveBeenCalledWith({ token_hash: 'internal-token', type: 'email' });
    },
  );

  it('returns a member with a completed profile to the original localized destination', async () => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias, true);
    await expect(signInWithPollar(credentials, '/dashboard/events')).rejects.toThrow(
      'Redirected to /en/dashboard/events',
    );
  });

  it.each([401, 403])(
    'does not issue an app session when Pollar rejects credentials (%s)',
    async (status) => {
      pollarFetch.mockResolvedValue(new Response(null, { status }));
      await expect(signInWithPollar(credentials, '/en/dashboard')).resolves.toEqual({
        status: 'error',
      });
      expect(rpc).not.toHaveBeenCalled();
      expect(generateLink).not.toHaveBeenCalled();
    },
  );

  it('retries a replaced Supabase exchange token without exposing or sending it', async () => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias);
    verifyOtp.mockResolvedValueOnce({ error: { code: 'otp_expired' } });
    await expect(signInWithPollar(credentials, '/en/dashboard')).rejects.toThrow(
      'Redirected to /en/dashboard/profile',
    );
    expect(verifyOtp).toHaveBeenCalledTimes(2);
  });

  it('will not sign in if the configured auth account was replaced', async () => {
    pollarFetch.mockResolvedValue(pollarProfile({ google: { id: 'g-id' } }));
    resolveAs(alias);
    generateLink.mockResolvedValue({
      data: { properties: { hashed_token: 'other-token' }, user: { id: accountId } },
    });
    await expect(signInWithPollar(credentials, '/en/dashboard')).resolves.toEqual({
      status: 'error',
    });
    expect(verifyOtp).not.toHaveBeenCalled();
  });
});

describe('member destination', () => {
  it('keeps the original destination through localized profile setup', () => {
    expect(memberDestination('pt', '/dashboard/events?view=past', false)).toBe(
      '/pt/dashboard/profile?next=%2Fpt%2Fdashboard%2Fevents%3Fview%3Dpast',
    );
    expect(memberDestination('pt', '/en/dashboard/events?view=past', true)).toBe(
      '/pt/dashboard/events?view=past',
    );
    expect(memberDestination('en', '/join', true)).toBe('/en/dashboard');
    expect(memberDestination('es', '/something/..//other.example', true)).toBe('/dashboard');
  });
});
