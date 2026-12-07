import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { groupCampusNotifications } from '@/lib/campus-notifications';

const db = new PGlite();
const member = '57c71543-e098-423a-a594-80f4158826bf';
const anotherMember = '17984271-67d0-4938-886b-b7116b3ed9cb';

async function asMember(id: string, statement: string, parameters: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.exec('set local role authenticated');
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [id]);
    return tx.query(statement, parameters);
  });
}

beforeAll(async () => {
  await db.exec(readFileSync('tests/fixtures/bootstrap.sql', 'utf8'));
  for (const file of readdirSync('supabase/migrations')
    .filter((name) => name.endsWith('.sql'))
    .sort()) {
    await db.exec(readFileSync(`supabase/migrations/${file}`, 'utf8'));
  }
  await db.query('insert into auth.users(id,email) values ($1,$2),($3,$4)', [
    member,
    'campus-member@example.invalid',
    anotherMember,
    'campus-other@example.invalid',
  ]);
});

afterAll(() => db.close());

it('keeps saved resources private, valid and idempotent', async () => {
  const save =
    'insert into public.member_saved_resources(member_id,resource_id) values ($1,$2) on conflict do nothing';
  const read = 'select resource_id from public.member_saved_resources';
  const remove =
    'delete from public.member_saved_resources where member_id = $1 returning resource_id';
  await asMember(member, save, [member, 'github-git']);
  await asMember(member, save, [member, 'github-git']);
  expect((await asMember(member, read)).rows).toEqual([{ resource_id: 'github-git' }]);
  expect((await asMember(anotherMember, read)).rows).toEqual([]);
  expect((await asMember(anotherMember, remove, [member])).rows).toEqual([]);
  await expect(asMember(anotherMember, save, [member, 'vercel-docs'])).rejects.toThrow(
    /row-level security/,
  );
  await expect(asMember(member, save, [member, 'missing-resource'])).rejects.toThrow(/foreign key/);
  await expect(
    db.transaction(async (tx) => {
      await tx.exec('set local role anon');
      await tx.query(read);
    }),
  ).rejects.toThrow(/permission denied/);

  await db.query(
    "insert into private.member_account_states(member_id,status) values ($1,'blocked')",
    [member],
  );
  expect((await asMember(member, read)).rows).toEqual([]);
  await expect(asMember(member, save, [member, 'vercel-docs'])).rejects.toThrow(
    /row-level security/,
  );
  await db.query('delete from private.member_account_states where member_id = $1', [member]);
  expect((await asMember(member, remove, [member])).rows).toEqual([{ resource_id: 'github-git' }]);
  expect((await asMember(member, read)).rows).toEqual([]);
});

it('groups notifications by the local day in Iguazú', () => {
  const item = (id: string, createdAt: string) => ({ id, title: id, createdAt, read: false });
  const groups = groupCampusNotifications([
    item('prior day', '2026-12-06T02:50:00Z'),
    item('new day', '2026-12-06T03:10:00Z'),
    item('same day', '2026-12-06T02:55:00Z'),
  ]);
  expect(groups.map(({ date, entries }) => [date, entries.map(({ id }) => id)])).toEqual([
    ['2026-12-06', ['new day']],
    ['2026-12-05', ['same day', 'prior day']],
  ]);
});
