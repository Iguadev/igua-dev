import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';

const sql = new PGlite();
const owner = '11111111-1111-4111-8111-111111111111';
const other = '22222222-2222-4222-8222-222222222222';
const project = '33333333-3333-4333-8333-333333333333';
const cover = `projects/${project}/44444444-4444-4444-8444-444444444444.webp`;

beforeAll(async () => {
  await sql.exec(readFileSync('tests/fixtures/bootstrap.sql', 'utf8'));
  for (const migration of readdirSync('supabase/migrations')
    .filter((name) => name.endsWith('.sql'))
    .sort()) {
    await sql.exec(readFileSync(`supabase/migrations/${migration}`, 'utf8'));
  }
  await sql.query('insert into auth.users values ($1,$2),($3,$4)', [
    owner,
    'owner@test.invalid',
    other,
    'other@test.invalid',
  ]);
  await sql.exec('update public.profiles set onboarded = true');
  await sql.exec(
    'grant usage on schema storage to anon, authenticated; grant select, insert, delete on storage.objects to authenticated; grant select on storage.objects to anon',
  );
  await sql.query(
    "insert into public.projects(id,owner_id,slug,title,description,visibility,status) values ($1,$2,'test-project','Test project','A fixture used to verify project cover ownership.','public','published')",
    [project, owner],
  );
});

afterAll(async () => sql.close());

async function asUser(user: string | null, statement: string, params: unknown[] = []) {
  return sql.transaction(async (tx) => {
    await tx.exec(user ? 'set local role authenticated' : 'set local role anon');
    if (user) await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [user]);
    return tx.query(statement, params);
  });
}

it('saves and revokes only the signed-in member’s updates preference', async () => {
  await expect(asUser(null, 'select public.set_community_updates(true)')).rejects.toThrow(
    'permission denied',
  );
  await asUser(owner, 'select public.set_community_updates(true)');
  const ownPreference = await asUser(owner, 'select updates from public.member_preferences');
  const otherPreference = await asUser(other, 'select updates from public.member_preferences');
  expect(ownPreference.rows).toEqual([{ updates: true }]);
  expect(otherPreference.rows).toEqual([{ updates: false }]);
  await sql.query(
    'update public.member_preferences set deletion_requested_at = now() where member_id = $1',
    [owner],
  );
  await asUser(owner, 'select public.set_community_updates(false)');
  await expect(asUser(owner, 'select public.set_community_updates(true)')).rejects.toThrow(
    'NOT_ALLOWED',
  );
});

it('restricts cover upload and replacement to the project owner and republishes only after review', async () => {
  const upload = "insert into storage.objects(name,bucket_id) values ($1,'covers')";
  await expect(asUser(other, upload, [cover])).rejects.toThrow('row-level security');
  await asUser(owner, upload, [cover]);

  const change = 'select public.set_project_cover($1,$2,$3)';
  await expect(asUser(other, change, [project, cover, null])).rejects.toThrow('NOT_OWNER');
  await asUser(owner, change, [project, cover, null]);
  await expect(asUser(owner, change, [project, null, null])).rejects.toThrow('STALE_COVER');

  const read = 'select name from storage.objects where name = $1';
  expect((await asUser(null, read, [cover])).rows).toEqual([]);
  expect((await asUser(owner, read, [cover])).rows).toEqual([{ name: cover }]);
  await asUser(owner, 'delete from storage.objects where name = $1', [cover]);
  expect((await asUser(owner, read, [cover])).rows).toEqual([{ name: cover }]);

  await sql.query("update public.projects set status = 'published' where id = $1", [project]);
  expect((await asUser(null, read, [cover])).rows).toEqual([{ name: cover }]);
  await asUser(owner, change, [project, null, cover]);
  await asUser(owner, 'delete from storage.objects where name = $1', [cover]);
  expect((await asUser(owner, read, [cover])).rows).toEqual([]);
});

it('restricts logo upload and replacement to the project owner and republishes only after review', async () => {
  const logo = `projects/${project}/logo/55555555-5555-4555-8555-555555555555.webp`;
  const upload = "insert into storage.objects(name,bucket_id) values ($1,'covers')";
  await expect(asUser(other, upload, [logo])).rejects.toThrow('row-level security');
  await asUser(owner, upload, [logo]);

  const change = 'select public.set_project_logo($1,$2,$3)';
  await expect(asUser(other, change, [project, logo, null])).rejects.toThrow('NOT_OWNER');
  await asUser(owner, change, [project, logo, null]);
  await expect(asUser(owner, change, [project, null, null])).rejects.toThrow('STALE_LOGO');

  const read = 'select name from storage.objects where name = $1';
  expect((await asUser(null, read, [logo])).rows).toEqual([]);
  expect((await asUser(owner, read, [logo])).rows).toEqual([{ name: logo }]);
  await asUser(owner, 'delete from storage.objects where name = $1', [logo]);
  expect((await asUser(owner, read, [logo])).rows).toEqual([{ name: logo }]);

  await sql.query("update public.projects set status = 'published' where id = $1", [project]);
  expect((await asUser(null, read, [logo])).rows).toEqual([{ name: logo }]);
  await asUser(owner, change, [project, null, logo]);
  await asUser(owner, 'delete from storage.objects where name = $1', [logo]);
  expect((await asUser(owner, read, [logo])).rows).toEqual([]);
});
