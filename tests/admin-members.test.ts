import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const sql = new PGlite();
const ADMIN = '11111111-1111-4111-8111-111111111111';
const MEMBER = '22222222-2222-4222-8222-222222222222';
const ORGANIZER = '33333333-3333-4333-8333-333333333333';

function asMember<T>(id: string, statement: string, params: unknown[] = []) {
  return sql.transaction(async (tx) => {
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [id]);
    return tx.query<T>(statement, params);
  });
}

beforeAll(async () => {
  await sql.exec(readFileSync('tests/fixtures/bootstrap.sql', 'utf8'));
  for (const migration of readdirSync('supabase/migrations')
    .filter((name) => name.endsWith('.sql'))
    .sort()) {
    await sql.exec(readFileSync(`supabase/migrations/${migration}`, 'utf8'));
  }
  await sql.query('insert into auth.users values ($1, $2), ($3, $4), ($5, $6)', [
    ADMIN,
    'admin@test.invalid',
    MEMBER,
    'member@test.invalid',
    ORGANIZER,
    'org@test.invalid',
  ]);
  await sql.query('insert into public.member_roles(member_id, role) values ($1, $2), ($3, $4)', [
    ADMIN,
    'admin',
    ORGANIZER,
    'organizer',
  ]);
  await sql.query('update public.profiles set display_name = $1 where id = $2', [
    'Miembro de prueba',
    MEMBER,
  ]);
});

afterAll(async () => sql.close());

describe.sequential('member administration', () => {
  it('reserves account, role and personal data operations for active administrators', async () => {
    const list = "select id from public.admin_member_list('prueba', 'member', 'active', 1)";
    await expect(asMember(ORGANIZER, list)).rejects.toThrow('FORBIDDEN');
    await expect(
      asMember(MEMBER, 'select * from public.admin_member_account($1)', [MEMBER]),
    ).rejects.toThrow('FORBIDDEN');
    await expect(
      asMember(MEMBER, 'select public.account_can_sign_in($1)', [ADMIN]),
    ).rejects.toThrow('permission denied');
    expect((await asMember(ADMIN, list)).rows).toEqual([{ id: MEMBER }]);

    await expect(
      asMember(ADMIN, "select public.set_member_role($1, 'member')", [ADMIN]),
    ).rejects.toThrow('SELF_DEMOTION_DISABLED');
    await expect(
      asMember(
        ADMIN,
        "select public.admin_set_member_status($1, 'disabled', null, 'Motivo de prueba')",
        [ADMIN],
      ),
    ).rejects.toThrow('LAST_ACTIVE_ADMIN');
  });

  it('blocks a previously signed-in member at the data boundary and audits reactivation', async () => {
    const active = 'select public.account_session_active() as active';
    expect((await asMember(MEMBER, active)).rows).toEqual([{ active: true }]);
    await asMember(
      ADMIN,
      "select public.admin_set_member_status($1, 'blocked', null, 'Motivo de prueba')",
      [MEMBER],
    );
    expect((await asMember(MEMBER, active)).rows).toEqual([{ active: false }]);
    expect(
      (await asMember(MEMBER, 'select member_id from public.member_preferences')).rows,
    ).toEqual([]);
    await expect(asMember(MEMBER, 'select public.request_deletion()')).rejects.toThrow(
      'ACCOUNT_INACTIVE',
    );
    await expect(asMember(MEMBER, 'select public.register_event($1)', [MEMBER])).rejects.toThrow(
      'ACCOUNT_INACTIVE',
    );
    expect(
      (await asMember(ADMIN, "select id from public.admin_member_list(null, null, 'blocked', 1)"))
        .rows,
    ).toEqual([{ id: MEMBER }]);

    await asMember(
      ADMIN,
      "select public.admin_set_member_status($1, 'active', null, 'Reactivación de prueba')",
      [MEMBER],
    );
    expect((await asMember(MEMBER, active)).rows).toEqual([{ active: true }]);
    const history = await asMember(
      ADMIN,
      "select actor_id, details->>'status' as status, details->>'reason' as reason from public.audit_logs where record_id=$1 and action='MEMBER_STATUS' order by created_at",
      [MEMBER],
    );
    expect(history.rows).toEqual([
      { actor_id: ADMIN, status: 'blocked', reason: 'Motivo de prueba' },
      { actor_id: ADMIN, status: 'active', reason: 'Reactivación de prueba' },
    ]);
  });

  it('automatically treats expired suspensions as active in both access checks and filters', async () => {
    await expect(
      asMember(
        ADMIN,
        "select public.admin_set_member_status($1, 'suspended', now(), 'Motivo de prueba')",
        [MEMBER],
      ),
    ).rejects.toThrow('INVALID_ACCOUNT_STATUS');
    await sql.query(
      "insert into private.member_account_states values ($1, 'suspended', now() - interval '1 hour')",
      [MEMBER],
    );
    expect(
      (await asMember(MEMBER, 'select public.account_session_active() as active')).rows,
    ).toEqual([{ active: true }]);
    expect(
      (await asMember(ADMIN, 'select * from public.admin_member_account($1)', [MEMBER])).rows,
    ).toEqual([{ status: 'active', suspended_until: null, verified_email: null }]);
  });

  it('preserves profile consent and onboarding when an admin edits the member record', async () => {
    await asMember(ADMIN, 'select public.admin_update_member_profile($1, $2)', [
      MEMBER,
      {
        display_name: 'Nombre modificado',
        city: 'Iguazú',
        experience: 'student',
        country: 'AR',
        public_profile: true,
        onboarded: true,
      },
    ]);
    const profile = await asMember(
      ADMIN,
      'select display_name, public_profile, onboarded from public.profiles where id=$1',
      [MEMBER],
    );
    expect(profile.rows).toEqual([
      { display_name: 'Nombre modificado', public_profile: false, onboarded: false },
    ]);
  });

  it('exposes verified contact only to administrators and keeps internal login addresses private', async () => {
    await sql.query(
      'insert into private.pollar_accounts(auth_user_id, login_email, verified_email) values ($1, $2, $3)',
      [MEMBER, 'internal-only@pollar.invalid', 'contact@test.invalid'],
    );
    const query = 'select * from public.admin_member_account($1)';
    expect((await asMember(ADMIN, query, [MEMBER])).rows).toEqual([
      { status: 'active', suspended_until: null, verified_email: 'contact@test.invalid' },
    ]);
    await expect(asMember(ORGANIZER, query, [MEMBER])).rejects.toThrow('FORBIDDEN');
  });

  it('applies group, role, search and status before pagination', async () => {
    await sql.exec(`
      insert into auth.users
      select gen_random_uuid(), 'team-fixture-' || number || '@test.invalid'
      from generate_series(1, 28) as number;

      update public.profiles set display_name = 'Equipo de prueba', created_at = now() + interval '1 hour'
      where id in (select id from auth.users where email like 'team-fixture-%');

      insert into public.member_roles(member_id, role)
      select id, 'contributor' from auth.users where email like 'team-fixture-%';
    `);
    const roleless = '44444444-4444-4444-8444-444444444444';
    await sql.query('insert into auth.users values ($1, $2)', [roleless, 'roleless@test.invalid']);
    await sql.query('delete from public.member_roles where member_id = $1', [roleless]);
    await sql.query("update public.profiles set display_name = 'Cambio de grupo' where id = $1", [
      MEMBER,
    ]);

    const grouped = 'select id from public.admin_member_list($1, $2, $3, $4, $5)';
    const normal = await asMember<{ id: string }>(ADMIN, grouped, [null, null, null, 1, 'members']);
    expect(normal.rows.map(({ id }) => id).sort()).toEqual([MEMBER, roleless]);
    const first = await asMember<{ id: string }>(ADMIN, grouped, [
      'Equipo',
      'contributor',
      'active',
      1,
      'team',
    ]);
    const second = await asMember<{ id: string }>(ADMIN, grouped, [
      'Equipo',
      'contributor',
      'active',
      2,
      'team',
    ]);
    expect(first.rows).toHaveLength(26);
    expect(second.rows).toHaveLength(3);
    expect(new Set([...first.rows.slice(0, 25), ...second.rows].map(({ id }) => id)).size).toBe(28);
    const matches = 'select id from public.admin_member_matches($1, $2, $3, $4)';
    const filters = ['Equipo', 'contributor', 'active', 'team'];
    expect((await asMember(ADMIN, matches, filters)).rows).toHaveLength(28);
    await expect(asMember(ORGANIZER, matches, filters)).rejects.toThrow('FORBIDDEN');
    await asMember(
      ADMIN,
      "select public.admin_set_member_status($1, 'blocked', null, 'Motivo de prueba')",
      [first.rows[0].id],
    );
    expect(
      (await asMember(ADMIN, grouped, ['Equipo', 'contributor', 'blocked', 1, 'team'])).rows,
    ).toEqual([first.rows[0]]);

    await expect(asMember(ORGANIZER, grouped, [null, null, null, 1, 'team'])).rejects.toThrow(
      'FORBIDDEN',
    );
    await asMember(ADMIN, "select public.set_member_role($1, 'contributor')", [MEMBER]);
    expect(
      (await asMember(ADMIN, grouped, ['Cambio de grupo', 'contributor', 'active', 1, 'team']))
        .rows,
    ).toEqual([{ id: MEMBER }]);
    expect((await asMember(ADMIN, grouped, [null, null, null, 1, 'members'])).rows).toEqual([
      { id: roleless },
    ]);
  });
});
