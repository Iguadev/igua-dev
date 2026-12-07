import 'server-only';

import type { db } from '@/lib/supabase/server';
import { serviceDb } from '@/lib/supabase/service';

type StateRpc = 'account_can_sign_in' | 'account_session_active';
type StateError = { code: string; message: string } | null;
type SessionClient = NonNullable<Awaited<ReturnType<typeof db>>>;

const missingRpcMessages: Record<StateRpc, string> = {
  account_can_sign_in:
    'Could not find the function public.account_can_sign_in(p_member) in the schema cache',
  account_session_active:
    'Could not find the function public.account_session_active without parameters in the schema cache',
};

export function accountStateUnavailable(error: StateError, rpc: StateRpc) {
  if (!error) return false;
  if (error.code === 'PGRST202') return error.message === missingRpcMessages[rpc];
  if (error.code === '42P01')
    return error.message === 'relation "private.member_account_states" does not exist';
  return (
    error.code === '42703' &&
    /^column (?:s\.)?(?:status|suspended_until) does not exist$/.test(error.message)
  );
}

export async function accountSessionActive(
  client: SessionClient,
  verifiedMemberId: string,
  service?: ReturnType<typeof serviceDb>,
) {
  const { data: active, error } = await client.rpc('account_session_active');
  if (!accountStateUnavailable(error, 'account_session_active')) return !error && active === true;

  try {
    const { data: allowed, error: accessError } = await (service ?? serviceDb()).rpc(
      'account_can_sign_in',
      { p_member: verifiedMemberId },
    );
    if (!accountStateUnavailable(accessError, 'account_can_sign_in'))
      return !accessError && allowed === true;

    // The signup trigger creates this row. RLS keeps it hidden for inactive accounts
    // even when PostgREST has a stale view of the account-state functions.
    const { data: preferences, error: preferencesError } = await client
      .from('member_preferences')
      .select('member_id')
      .eq('member_id', verifiedMemberId)
      .maybeSingle();
    return !preferencesError && preferences?.member_id === verifiedMemberId;
  } catch {
    return false;
  }
}
