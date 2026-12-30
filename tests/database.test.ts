import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { resources } from '../src/features/resources/catalog';
const sql = new PGlite();
const A = '11111111-1111-4111-8111-111111111111',
  B = '22222222-2222-4222-8222-222222222222',
  C = '33333333-3333-4333-8333-333333333333',
  D = '44444444-4444-4444-8444-444444444444',
  E = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
async function asUser<T>(user: string, query: string, params: unknown[] = []) {
  return sql.transaction(async (tx) => {
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [user]);
    return tx.query<T>(query, params);
  });
}
async function asService<T>(query: string, params: unknown[] = []) {
  return sql.transaction(async (tx) => {
    await tx.exec('set local role service_role');
    return tx.query<T>(query, params);
  });
}
beforeAll(async () => {
  await sql.exec(readFileSync('tests/fixtures/bootstrap.sql', 'utf8'));
  const migrations = readdirSync('supabase/migrations')
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of migrations)
    await sql.exec(readFileSync(`supabase/migrations/${file}`, 'utf8'));
  await sql.query('insert into auth.users values($1,$2),($3,$4),($5,$6),($7,$8)', [
    A,
    'a@test.invalid',
    B,
    'b@test.invalid',
    C,
    'c@test.invalid',
    D,
    'd@test.invalid',
  ]);
  await sql.exec(
    `update public.profiles set onboarded=true,display_name='Test',city='Iguazú';insert into public.events(id,slug,title,description,category,starts_at,ends_at,capacity,status,registration_status) values('${E}','test-event','TEST ONLY','Fictional integration test event','test',now()+interval '10 days',now()+interval '10 days 2 hours',1,'published','open');`,
  );
});
afterAll(async () => sql.close());
describe.sequential('PostgreSQL permissions and transactional registration', () => {
  it('enables RLS on every public table', async () => {
    const r = await sql.query<{ relname: string }>(
      "select relname from pg_class c join pg_namespace n on c.relnamespace=n.oid where n.nspname='public' and c.relkind='r' and not c.relrowsecurity",
    );
    expect(r.rows).toEqual([]);
  });
  it('limits the table grants inherited from the hosted defaults', async () => {
    const { rows } = await sql.query(`select
      has_table_privilege('anon', 'public.events', 'SELECT') as public_events,
      has_table_privilege('anon', 'public.events', 'INSERT') as anonymous_event_insert,
      has_table_privilege('anon', 'public.member_roles', 'SELECT') as anonymous_roles,
      has_table_privilege('authenticated', 'public.events', 'UPDATE') as staff_event_update,
      has_table_privilege('authenticated', 'public.events', 'TRUNCATE') as member_truncate,
      has_table_privilege('authenticated', 'public.event_registrations', 'INSERT') as direct_registration`);
    expect(rows).toEqual([
      {
        public_events: true,
        anonymous_event_insert: false,
        anonymous_roles: false,
        staff_event_update: true,
        member_truncate: false,
        direct_registration: false,
      },
    ]);
  });
  it('publishes the existing catalog in order and prevents client writes', async () => {
    const { rows } = await sql.transaction(async (tx) => {
      await tx.exec('set local role anon');
      return tx.query(`
        select id, title, provider, description, url, english_url as "englishUrl",
               category, format, language, tags
        from public.resources
        order by sort_order, id
      `);
    });
    expect(rows).toEqual(resources.map((entry) => ({ englishUrl: null, ...entry })));
    const read = await asUser(A, 'select id from public.resources');
    expect(read.rows).toHaveLength(resources.length);
    await expect(asUser(A, 'delete from public.resources')).rejects.toThrow('permission denied');
  });
  it('preserves the legacy profile and shares it across linked Pollar methods', async () => {
    const emailKey = '1'.repeat(64);
    const googleKey = '2'.repeat(64);
    const query = 'select * from public.resolve_pollar_account($1::text[], $2::text)';
    const first = await asService<{ account_id: string; email: string }>(query, [
      [emailKey],
      'a@test.invalid',
    ]);
    expect(first.rows[0].email).toBe('a@test.invalid');
    await asService('select public.bind_pollar_account($1::uuid, $2::uuid)', [
      first.rows[0].account_id,
      A,
    ]);
    await asService(query, [[googleKey, emailKey], 'a@test.invalid']);
    const returning = await asService(query, [[googleKey], null]);
    expect(returning.rows).toEqual([{ ...first.rows[0], user_id: A }]);
    await expect(asUser(A, query, [[googleKey], null])).rejects.toThrow('permission denied');
  });

  it('keeps a wallet-only account stable and rejects a conflicting verified legacy email', async () => {
    const walletKey = '3'.repeat(64);
    const query = 'select * from public.resolve_pollar_account($1::text[], $2::text)';
    const first = await asService<{ email: string }>(query, [[walletKey], null]);
    expect(first.rows[0].email).toMatch(/@pollar\.invalid$/);
    const returning = await asService(query, [[walletKey], null]);
    expect(returning.rows).toEqual(first.rows);
    await expect(asService(query, [[walletKey, '4'.repeat(64)], 'b@test.invalid'])).rejects.toThrow(
      'POLLAR_ACCOUNT_CONFLICT',
    );
  });
  it('keeps profiles opt-in and preferences private', async () => {
    const r = await asUser<{ id: string }>(A, 'select id from profiles');
    expect(r.rows.map((x) => x.id)).toEqual([A]);
    const prefs = await asUser(A, 'select * from member_preferences where member_id=$1', [B]);
    expect(prefs.rows).toHaveLength(0);
  });
  it('prevents self-elevation through both table and RPC', async () => {
    await expect(
      asUser(A, "insert into member_roles(member_id,role) values($1,'admin')", [A]),
    ).rejects.toThrow();
    await expect(asUser(A, "select set_member_role($1,'admin')", [A])).rejects.toThrow('FORBIDDEN');
  });
  it('prevents direct writes to registrations', async () => {
    await expect(
      asUser(
        A,
        "insert into event_registrations(event_id,member_id,status) values($1,$2,'confirmed')",
        [E, A],
      ),
    ).rejects.toThrow();
  });
  it('allows exactly one seat and waitlists overflow under queued requests', async () => {
    const results = await Promise.all([
      asUser<{ register_event: string }>(A, 'select register_event($1)', [E]),
      asUser<{ register_event: string }>(B, 'select register_event($1)', [E]),
      asUser<{ register_event: string }>(C, 'select register_event($1)', [E]),
    ]);
    expect(results.map((r) => r.rows[0].register_event).sort()).toEqual([
      'confirmed',
      'waitlisted',
      'waitlisted',
    ]);
    const count = await sql.query<{ n: number }>(
      "select count(*)::int n from event_registrations where status='confirmed'",
    );
    expect(count.rows[0].n).toBe(1);
  });
  it('makes retries idempotent and does not enqueue duplicate email', async () => {
    await asUser(A, 'select register_event($1)', [E]);
    const count = await sql.query<{ n: number }>(
      'select count(*)::int n from private.email_outbox',
    );
    expect(count.rows[0].n).toBe(3);
  });
  it('promotes the oldest waitlist entry when a confirmed member cancels', async () => {
    const oldest = await sql.query<{ member_id: string }>(
      "select member_id from event_registrations where status='waitlisted' order by created_at,id limit 1",
    );
    await asUser(A, 'select cancel_registration($1)', [E]);
    const r = await sql.query<{ member_id: string; status: string }>(
      "select member_id,status from event_registrations where status='confirmed'",
    );
    expect(r.rows).toEqual([{ member_id: oldest.rows[0].member_id, status: 'confirmed' }]);
  });
  it('denies drafts and closed registration even for authenticated users', async () => {
    await sql.exec("update events set registration_status='closed'");
    await expect(asUser(D, 'select register_event($1)', [E])).rejects.toThrow(
      'REGISTRATION_CLOSED',
    );
    await sql.exec("update events set registration_status='open'");
  });
  it('does not allow capacity reduction below confirmed seats', async () => {
    await expect(sql.exec('update events set capacity=0')).rejects.toThrow();
  });
  it('rejects project edits and moderation by another member', async () => {
    const data = {
      slug: 'test-project',
      title: 'TEST ONLY project',
      description: 'This fictional project exists only in automated integration tests.',
      github_url: '',
      demo_url: '',
      visibility: 'public',
    };
    const r = await asUser<{ save_project: string }>(
      A,
      'select save_project(null,$1::jsonb,$2::text[])',
      [JSON.stringify(data), ['TypeScript']],
    );
    const id = r.rows[0].save_project;
    await expect(
      asUser(B, 'select save_project($1,$2::jsonb,$3::text[])', [id, JSON.stringify(data), []]),
    ).rejects.toThrow('NOT_OWNER');
    await expect(
      asUser(A, "select moderate_project($1,'published',now(),null)", [id]),
    ).rejects.toThrow('FORBIDDEN');
    const hidden = await asUser(B, 'select * from projects where id=$1', [id]);
    expect(hidden.rows).toHaveLength(0);
  });
  it('stores an optional project call to action and rejects incomplete buttons', async () => {
    const data = {
      slug: 'cta-project',
      title: 'TEST ONLY CTA project',
      description: 'This fictional project exists only in automated integration tests.',
      github_url: '',
      demo_url: '',
      visibility: 'private',
      cta_label: 'Probar ahora',
      cta_url: 'https://example.test/cta',
    };
    const saved = await asUser<{ save_project: string }>(
      A,
      'select save_project(null,$1::jsonb,$2::text[])',
      [JSON.stringify(data), []],
    );
    const id = saved.rows[0].save_project;
    expect(
      (await asUser(A, 'select cta_label, cta_url from projects where id=$1', [id])).rows,
    ).toEqual([{ cta_label: 'Probar ahora', cta_url: 'https://example.test/cta' }]);
    await expect(
      asUser(A, 'select save_project($1,$2::jsonb,$3::text[])', [
        id,
        JSON.stringify({ ...data, cta_url: '' }),
        [],
      ]),
    ).rejects.toThrow('INVALID_CTA');
    await asUser(A, 'select save_project($1,$2::jsonb,$3::text[])', [
      id,
      JSON.stringify({ ...data, cta_label: '', cta_url: '' }),
      [],
    ]);
    expect(
      (await asUser(A, 'select cta_label, cta_url from projects where id=$1', [id])).rows,
    ).toEqual([{ cta_label: null, cta_url: null }]);
  });
  it('publishes only after admin approval, and edits reset moderation', async () => {
    await sql.query("insert into member_roles(member_id,role) values($1,'admin')", [D]);
    const r = await sql.query<{ id: string; revision: string }>(
      "select id, updated_at::text as revision from projects where slug='test-project'",
    );
    const { id, revision } = r.rows[0];
    await asUser(D, "select moderate_project($1,'published',$2,null)", [id, revision]);
    expect((await asUser(B, 'select * from projects where id=$1', [id])).rows).toHaveLength(1);
    await asUser(A, 'select save_project($1,$2::jsonb,$3::text[])', [
      id,
      JSON.stringify({
        title: 'Edited project',
        description: 'This edited description is long enough to pass constraints.',
        visibility: 'public',
      }),
      [],
    ]);
    expect((await asUser(B, 'select * from projects where id=$1', [id])).rows).toHaveLength(0);
  });
  it('rejects stale reviews and requires feedback before rejecting the current submission', async () => {
    const {
      rows: [p],
    } = await sql.query<{ id: string; revision: string }>(
      "select id, updated_at::text as revision from projects where slug='test-project'",
    );
    const data = {
      title: 'TEST ONLY revised project',
      description: 'This newer submission should require another review.',
      visibility: 'public',
    };
    await asUser(A, 'select save_project($1,$2,$3)', [p.id, JSON.stringify(data), []]);
    const {
      rows: [{ revision }],
    } = await sql.query<{ revision: string }>(
      'select updated_at::text as revision from projects where id=$1',
      [p.id],
    );
    await expect(
      asUser(D, "select moderate_project($1,'published',$2,null)", [p.id, p.revision]),
    ).rejects.toThrow('STALE_REVIEW');
    await expect(
      asUser(D, "select moderate_project($1,'rejected',$2,' ')", [p.id, revision]),
    ).rejects.toThrow('REASON_REQUIRED');
    await asUser(D, "select moderate_project($1,'rejected',$2,'Add setup instructions')", [
      p.id,
      revision,
    ]);
    expect(
      (await asUser(A, 'select status, rejection_reason from projects where id=$1', [p.id])).rows,
    ).toEqual([{ status: 'rejected', rejection_reason: 'Add setup instructions' }]);
    expect((await asUser(B, 'select id from projects where id=$1', [p.id])).rows).toEqual([]);
    await asUser(A, 'select save_project($1,$2,$3)', [p.id, JSON.stringify(data), []]);
    expect(
      (await asUser(A, 'select status, rejection_reason from projects where id=$1', [p.id])).rows,
    ).toEqual([{ status: 'pending', rejection_reason: null }]);
  });
  it('only approves one public project per GitHub repository', async () => {
    const { rows } = await sql.query<{ id: string; revision: string }>(
      `insert into projects (owner_id, slug, title, description, visibility, github_url)
       values ($1, 'duplicate-test-1', 'First test project', 'Fictional repository for integration tests', 'public', 'https://github.com/igua-test/demo.git'),
              ($2, 'duplicate-test-2', 'Second test project', 'Fictional repository for integration tests', 'public', 'https://www.github.com/IGUA-Test/Demo/tree/main'),
              ($2, 'duplicate-test-3', 'Private test project', 'Fictional repository for integration tests', 'private', 'https://github.com/igua-test/demo')
       returning id, updated_at::text as revision`,
      [A, B],
    );
    await asUser(D, "select moderate_project($1,'published',$2,null)", [
      rows[0].id,
      rows[0].revision,
    ]);
    await expect(
      asUser(D, "select moderate_project($1,'published',$2,null)", [rows[1].id, rows[1].revision]),
    ).rejects.toThrow('REPOSITORY_PUBLISHED');
    await asUser(D, "select moderate_project($1,'published',$2,null)", [
      rows[2].id,
      rows[2].revision,
    ]);
    expect(
      (
        await asUser(C, 'select id from projects where id=any($1::uuid[])', [
          rows.map((row) => row.id),
        ])
      ).rows,
    ).toEqual([{ id: rows[0].id }]);
  });
  it('keeps invitations and private project access scoped to the team', async () => {
    const {
      rows: [{ id }],
    } = await sql.query<{ id: string }>("select id from projects where slug='duplicate-test-3'");
    const mutate = (actor: string, target: string, operation: string) =>
      asUser(actor, 'select manage_project_team($1,$2,$3)', [id, target, operation]);
    await expect(mutate(A, C, 'invite')).rejects.toThrow('TEAM_FORBIDDEN');
    await expect(mutate(C, C, 'accept')).rejects.toThrow('INVITATION_UNAVAILABLE');
    await mutate(D, C, 'invite');
    await mutate(B, C, 'invite');
    expect((await asUser(C, 'select * from project_invitations()')).rows).toEqual([
      { project_id: id, title: 'Private test project' },
    ]);
    expect((await asUser(A, 'select * from project_invitations()')).rows).toEqual([]);
    expect((await asUser(C, 'select * from project_team($1)', [id])).rows).toEqual([]);
    expect((await asUser(C, 'select id from projects where id=$1', [id])).rows).toEqual([]);
    await expect(mutate(A, C, 'accept')).rejects.toThrow('TEAM_FORBIDDEN');
    await mutate(C, C, 'decline');
    expect((await asUser(C, 'select * from project_invitations()')).rows).toEqual([]);
    await mutate(B, C, 'invite');
    await mutate(C, C, 'accept');
    await mutate(C, C, 'accept');
    expect((await asUser(C, 'select * from project_invitations()')).rows).toEqual([]);
    expect(
      (await asUser(C, 'select state from project_team($1) order by state', [id])).rows,
    ).toEqual([{ state: 'accepted' }, { state: 'owner' }]);
    expect((await asUser(C, 'select id from projects where id=$1', [id])).rows).toEqual([{ id }]);
    await expect(asUser(C, "select save_project($1,'{}','{}')", [id])).rejects.toThrow('NOT_OWNER');
    await mutate(C, C, 'leave');
    expect((await asUser(C, 'select id from projects where id=$1', [id])).rows).toEqual([]);
    await mutate(B, C, 'invite');
    await mutate(C, C, 'accept');
    await mutate(B, C, 'remove');
    expect((await asUser(C, 'select id from projects where id=$1', [id])).rows).toEqual([]);
  });
  it('lists accepted collaborations for public profiles on public projects', async () => {
    const {
      rows: [{ id }],
    } = await sql.query<{ id: string }>("select id from projects where slug='duplicate-test-1'");
    const publicCollaborations = () =>
      sql.transaction(async (tx) => {
        await tx.exec('set local role anon');
        return tx.query('select member_id from project_members where project_id=$1', [id]);
      });
    await asUser(A, "select manage_project_team($1,$2,'invite')", [id, C]);
    expect((await publicCollaborations()).rows).toEqual([]);
    await asUser(C, "select manage_project_team($1,$2,'accept')", [id, C]);
    expect((await publicCollaborations()).rows).toEqual([]);
    await sql.query('update profiles set public_profile=true where id=$1', [C]);
    expect((await publicCollaborations()).rows).toEqual([{ member_id: C }]);
  });
  it('stores private inquiries without public insertion access', async () => {
    await expect(asUser(A, "select submit_inquiry('{}'::jsonb)")).rejects.toThrow();
    expect((await asUser(A, 'select * from partnership_inquiries')).rows).toHaveLength(0);
  });
  it('claims each queued email once during its delivery lease', async () => {
    const first = await sql.query('select * from public.claim_email_batch()');
    const second = await sql.query('select * from public.claim_email_batch()');
    expect(first.rows.length).toBeGreaterThan(0);
    expect(second.rows).toHaveLength(0);
  });
  it('records role and content changes in audit logs', async () => {
    const r = await sql.query<{ n: number }>(
      "select count(*)::int n from audit_logs where table_name='member_roles'",
    );
    expect(r.rows[0].n).toBeGreaterThan(0);
  });
});

describe.sequential('onboarding, public access and staff boundaries', () => {
  it('saves only the authenticated profile and keeps visibility opt-in', async () => {
    const data = {
      display_name: 'Updated A',
      city: 'Puerto Iguazú',
      experience: 'junior',
      bio: 'Bio',
      public_profile: false,
      updates: true,
    };
    await asUser(A, 'select save_profile($1::jsonb,$2::uuid[])', [
      JSON.stringify({ ...data, country: ' Brasil ', id: B, role: 'admin' }),
      [],
    ]);
    expect((await asUser(A, 'select display_name from profiles where id=$1', [A])).rows).toEqual([
      { display_name: 'Updated A' },
    ]);
    expect((await asUser(B, 'select id from profiles where id=$1', [A])).rows).toHaveLength(0);
    const readCountry = 'select country from member_preferences where member_id=$1';
    expect((await asUser(A, readCountry, [A])).rows).toEqual([{ country: 'Brasil' }]);
    expect((await asUser(B, readCountry, [A])).rows).toHaveLength(0);
    await asUser(A, 'select save_profile($1::jsonb,$2::uuid[])', [JSON.stringify(data), []]);
    expect((await asUser(A, readCountry, [A])).rows).toEqual([{ country: 'Brasil' }]);
    await expect(
      asUser(A, 'select save_profile($1::jsonb,$2::uuid[])', [
        JSON.stringify({ ...data, country: ' ' }),
        [],
      ]),
    ).rejects.toThrow('INVALID_COUNTRY');
    expect(
      (await asUser(A, "select role from member_roles where member_id=$1 and role='admin'", [A]))
        .rows,
    ).toHaveLength(0);
  });
  it('saves optional activities privately and lets members clear them', async () => {
    const read = 'select activities, other_activity from member_preferences where member_id=$1';
    const save = 'select save_profile($1::jsonb,$2::uuid[])';
    const profile = { display_name: 'Test', city: 'Puerto Iguazú', experience: 'junior' };
    const empty = { activities: [], other_activity: '' };
    expect((await asUser(B, read, [B])).rows).toEqual([empty]);

    await asUser(B, save, [
      JSON.stringify({
        ...profile,
        activities: ['teaching', 'mentoring', 'teaching'],
        other_activity: '  Technical writing  ',
        public_profile: true,
      }),
      [],
    ]);
    const saved = { activities: ['mentoring', 'teaching'], other_activity: 'Technical writing' };
    expect((await asUser(B, read, [B])).rows).toEqual([saved]);
    expect((await asUser(A, 'select id from profiles where id=$1', [B])).rows).toEqual([{ id: B }]);
    expect((await asUser(A, read, [B])).rows).toEqual([]);
    expect((await asUser(D, read, [B])).rows).toEqual([saved]);
    await expect(
      sql.transaction(async (tx) => {
        await tx.exec('set local role anon');
        await tx.query(read, [B]);
      }),
    ).rejects.toThrow('permission denied');

    await expect(
      asUser(B, save, [JSON.stringify({ ...profile, activities: ['unknown'] }), []]),
    ).rejects.toMatchObject({ code: '23514' });
    await expect(
      asUser(B, save, [JSON.stringify({ ...profile, other_activity: 'x'.repeat(121) }), []]),
    ).rejects.toMatchObject({ code: '23514' });
    await asUser(B, save, [JSON.stringify(profile), []]);
    expect((await asUser(B, read, [B])).rows).toEqual([saved]);
    await asUser(B, save, [JSON.stringify({ ...profile, ...empty }), []]);
    expect((await asUser(B, read, [B])).rows).toEqual([empty]);
  });
  it('persists ordered activities privately and preserves existing legacy titles', async () => {
    const read =
      'select activities, other_activity, activity_order from member_preferences where member_id=$1';
    const save = 'select save_profile($1::jsonb,$2::uuid[],$3::jsonb)';
    const profile = { display_name: 'Test', city: 'Puerto Iguazú', experience: 'junior' };
    const legacy = 'Diseño 3D + arte';
    await asUser(B, 'select save_profile($1::jsonb,$2::uuid[])', [
      JSON.stringify({ ...profile, other_activity: legacy }),
      [],
    ]);
    const order = [
      { kind: 'custom', value: '  EDICIO\u0301N  AUDIOVISUAL ' },
      { kind: 'preset', value: 'teaching' },
      { kind: 'custom', value: legacy },
      { kind: 'preset', value: 'mentoring' },
      { kind: 'custom', value: ' MÚSICA POPULAR ' },
    ];
    const normalized = order.map((item, index) =>
      index === 0
        ? { ...item, value: 'Edición audiovisual' }
        : index === 4
          ? { ...item, value: 'Música popular' }
          : item,
    );
    const saved = {
      activities: ['mentoring', 'teaching'],
      other_activity: 'Edición audiovisual',
      activity_order: normalized,
    };
    await asUser(B, save, [JSON.stringify(profile), [], JSON.stringify(order)]);
    expect((await asUser(B, read, [B])).rows).toEqual([saved]);
    expect((await asUser(A, read, [B])).rows).toEqual([]);
    expect((await asUser(D, read, [B])).rows).toEqual([saved]);
    await expect(
      asUser(B, 'update member_preferences set activity_order=$1 where member_id=$2', ['[]', B]),
    ).rejects.toThrow('permission denied');

    for (const invalid of [
      [{ kind: 'custom', value: 'Diseño ４' }],
      [{ kind: 'custom', value: 'Diseño +' }],
      [
        { kind: 'custom', value: 'MÚSICA' },
        { kind: 'custom', value: 'música' },
      ],
      [
        { kind: 'preset', value: 'mentoring' },
        { kind: 'custom', value: 'mentoría' },
      ],
    ]) {
      await expect(
        asUser(B, save, [JSON.stringify(profile), [], JSON.stringify(invalid)]),
      ).rejects.toThrow('INVALID_ACTIVITY_ORDER');
    }
    const changed = [...normalized].reverse();
    await asUser(B, save, [JSON.stringify(profile), [], JSON.stringify(changed)]);
    expect((await asUser(B, read, [B])).rows).toEqual([
      {
        activities: ['mentoring', 'teaching'],
        other_activity: 'Música popular',
        activity_order: changed,
      },
    ]);
    await asUser(B, save, [JSON.stringify(profile), [], '[]']);
    expect((await asUser(B, read, [B])).rows).toEqual([
      {
        activities: [],
        other_activity: '',
        activity_order: [],
      },
    ]);
  });
  it('changes profile visibility independently and preserves it during other profile saves', async () => {
    const read = 'select id, public_profile from profiles where id=$1';
    const set = 'select set_profile_visibility($1::boolean)';
    const save = 'select save_profile($1::jsonb,$2::uuid[],$3::jsonb)';
    const profile = { display_name: 'Test', city: 'Puerto Iguazú', experience: 'junior' };

    await asUser(B, set, [true]);
    expect((await asUser(A, read, [B])).rows).toEqual([{ id: B, public_profile: true }]);
    await asUser(B, save, [JSON.stringify(profile), [], '[]']);
    expect((await asUser(A, read, [B])).rows).toEqual([{ id: B, public_profile: true }]);
    await asUser(B, set, [false]);
    expect((await asUser(A, read, [B])).rows).toEqual([]);
    expect((await asUser(B, read, [B])).rows).toEqual([{ id: B, public_profile: false }]);
    await expect(asUser(B, set, [null])).rejects.toThrow('INVALID_PROFILE_VISIBILITY');
    await expect(
      sql.transaction(async (tx) => {
        await tx.exec('set local role anon');
        await tx.query(set, [true]);
      }),
    ).rejects.toThrow('permission denied');
    await sql.query('update public.profiles set onboarded=false where id=$1', [C]);
    try {
      await expect(asUser(C, set, [true])).rejects.toThrow('ONBOARDING_REQUIRED');
    } finally {
      await sql.query('update public.profiles set onboarded=true where id=$1', [C]);
    }
  });
  it('requires onboarding before registration even on direct RPC calls', async () => {
    await sql.query('update profiles set onboarded=false where id=$1', [C]);
    await expect(asUser(C, 'select register_event($1)', [E])).rejects.toThrow(
      'ONBOARDING_REQUIRED',
    );
    await sql.query('update profiles set onboarded=true where id=$1', [C]);
  });
  it('allows public venue reads only when referenced by a public event', async () => {
    const r = await sql.query<{ id: string }>(
      "insert into venues(name,address) values('TEST VENUE','TEST ADDRESS') returning id",
    );
    const id = r.rows[0].id;
    expect((await asUser(A, 'select * from venues where id=$1', [id])).rows).toHaveLength(0);
    await sql.query('update events set venue_id=$1 where id=$2', [id, E]);
    expect((await asUser(A, 'select * from venues where id=$1', [id])).rows).toHaveLength(1);
  });
  it('exposes availability counts without leaking attendee rows', async () => {
    expect(
      (await asUser<{ event_availability: number }>(C, 'select event_availability($1)', [E]))
        .rows[0].event_availability,
    ).toBe(0);
    expect(
      (await asUser(A, 'select * from event_registrations where member_id=$1', [B])).rows,
    ).toHaveLength(0);
  });
  it('restricts organizers to event management and keeps admin operations protected', async () => {
    await sql.query("insert into member_roles(member_id,role) values($1,'organizer')", [C]);
    await asUser(C, "update events set title='Updated by organizer' where id=$1", [E]);
    await expect(
      asUser(A, "update events set title='Hijacked' where id=$1", [E]),
    ).resolves.toMatchObject({ affectedRows: 0 });
    await expect(asUser(C, "select set_member_role($1,'admin')", [C])).rejects.toThrow('FORBIDDEN');
    await expect(
      asUser(C, "insert into partners(name,category,approved) values('Fake','test',true)"),
    ).rejects.toThrow();
  });
  it('hides draft events from members', async () => {
    await sql.query("update events set status='draft' where id=$1", [E]);
    expect((await asUser(A, 'select * from events where id=$1', [E])).rows).toHaveLength(0);
    await sql.query("update events set status='published' where id=$1", [E]);
  });
  it('stops actual capacity reductions below confirmed registrations', async () => {
    const r = await sql.query<{ id: string }>(
      "insert into events(slug,title,description,category,starts_at,ends_at,capacity,status,registration_status) values('capacity-test','TEST ONLY','Test capacity reduction','test',now()+interval '3 days',now()+interval '4 days',2,'published','open') returning id",
    );
    const id = r.rows[0].id;
    await asUser(A, 'select register_event($1)', [id]);
    await asUser(B, 'select register_event($1)', [id]);
    await expect(asUser(C, 'update events set capacity=1 where id=$1', [id])).rejects.toThrow(
      'CAPACITY_BELOW_CONFIRMED',
    );
  });
  it('hides public profiles immediately on deletion request', async () => {
    await sql.query('update profiles set public_profile=true where id=$1', [A]);
    await asUser(A, 'select request_deletion()');
    expect((await asUser(B, 'select * from profiles where id=$1', [A])).rows).toHaveLength(0);
    await expect(asUser(A, 'select set_profile_visibility(true)')).rejects.toThrow(
      'PROFILE_DELETION_REQUESTED',
    );
    await expect(
      asUser(A, 'select save_profile($1::jsonb,$2::uuid[])', [
        JSON.stringify({
          display_name: 'Test',
          city: 'Puerto Iguazú',
          experience: 'junior',
          public_profile: true,
        }),
        [],
      ]),
    ).rejects.toThrow('PROFILE_DELETION_REQUESTED');
    await asUser(A, 'select set_profile_visibility(false)');
    expect((await asUser(B, 'select * from profiles where id=$1', [A])).rows).toHaveLength(0);
    const r = await asUser<{ deletion_requested_at: string }>(
      A,
      'select deletion_requested_at from member_preferences where member_id=$1',
      [A],
    );
    expect(r.rows[0].deletion_requested_at).toBeTruthy();
  });
  it('aggregates public visits and protects community metrics from organizers and members', async () => {
    const dashboard = 'select admin_dashboard_metrics() as metrics';
    const increment = 'select record_public_page_view()';
    await expect(asUser(A, dashboard)).rejects.toThrow('FORBIDDEN');
    await expect(asUser(C, increment)).rejects.toThrow('permission denied');
    await asService(increment);
    await asService(increment);

    const organizer = (await asUser(C, dashboard)).rows[0];
    expect(organizer).toMatchObject({
      metrics: { accounts: null, pageViews: null, events: { upcoming: 2, attended: 0 } },
    });

    await sql.query(
      "insert into public.member_roles(member_id, role) values ($1, 'admin') on conflict do nothing",
      [D],
    );
    const admin = (await asUser(D, dashboard)).rows[0];
    expect(admin).toMatchObject({
      metrics: {
        accounts: {
          total: 4,
          current: 4,
          previous: 0,
          months: expect.arrayContaining([{ month: expect.any(String), count: 4 }]),
        },
        pageViews: { firstRecordedOn: expect.any(String), current: 2 },
      },
    });
  });
  it('compares equal complete local periods and withholds partial visit counts', async () => {
    const comparison = 'select admin_period_comparison($1) as metrics';
    type Metrics = {
      currentStart: string;
      currentEnd: string;
      previousStart: string;
      previousEnd: string;
      accounts: [number, number] | null;
      pageViews: [number | null, number | null] | null;
    };
    await expect(asUser(A, comparison, [7])).rejects.toThrow('FORBIDDEN');
    await expect(asUser(D, comparison, [8])).rejects.toThrow('INVALID_PERIOD');
    expect((await asUser(C, comparison, [7])).rows[0]).toMatchObject({
      metrics: { accounts: null, pageViews: null },
    });

    await sql.exec(`
      update public.profiles set created_at = ((now() at time zone 'America/Argentina/Buenos_Aires')::date - 7)::timestamp
        at time zone 'America/Argentina/Buenos_Aires' where id = '${A}';
      update public.profiles set created_at = ((now() at time zone 'America/Argentina/Buenos_Aires')::date - 14)::timestamp
        at time zone 'America/Argentina/Buenos_Aires' where id = '${B}';
      insert into private.public_page_views_daily (viewed_on, views)
      select today - days, views from (select (now() at time zone 'America/Argentina/Buenos_Aires')::date as today) calendar
      cross join (values (7, 3), (14, 8)) as visits(days, views);
    `);

    const { metrics } = (await asUser<{ metrics: Metrics }>(D, comparison, [7])).rows[0];
    const date = (value: string) => Date.parse(value) / 86_400_000;
    expect(date(metrics.currentEnd) - date(metrics.currentStart)).toBe(6);
    expect(date(metrics.previousEnd) - date(metrics.previousStart)).toBe(6);
    expect(date(metrics.currentStart) - date(metrics.previousEnd)).toBe(1);
    expect(metrics.accounts).toEqual([1, 1]);
    expect(metrics.pageViews).toEqual([3, null]);

    await sql.query('insert into private.public_page_views_daily values ($1::date - 1, 1)', [
      metrics.previousStart,
    ]);
    expect((await asUser(D, comparison, [7])).rows[0]).toMatchObject({
      metrics: { pageViews: [3, 8] },
    });
  });
});
