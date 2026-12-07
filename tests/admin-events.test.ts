import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const db = new PGlite();
const organizer = '11111111-1111-4111-8111-111111111111';
const delegate = '22222222-2222-4222-8222-222222222222';
const firstParticipant = '33333333-3333-4333-8333-333333333333';
const waitingParticipant = '44444444-4444-4444-8444-444444444444';
const otherEvent = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const otherRegistration = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const joinUrl = 'https://test.invalid/private-meeting';
const event = {
  slug: 'event-management-test',
  title: 'Test de permisos',
  description: 'Descripción exclusiva para pruebas',
  category: 'test',
  starts_at: '2099-03-14T18:00:00-03:00',
  ends_at: '2099-03-14T20:00:00-03:00',
  modality: 'online',
  capacity: 1,
  registration_status: 'open',
  status: 'draft',
};
let eventId: string;

async function queryAs<T>(user: string | null, query: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.exec(user ? 'set local role authenticated' : 'set local role anon');
    if (user) await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user]);
    return tx.query<T>(query, params);
  });
}

function saveEvent(user: string, id: string | null, changes = {}, link: string | null = joinUrl) {
  return queryAs<{ id: string }>(user, 'select public.save_managed_event($1,$2,$3) as id', [
    id,
    JSON.stringify({ ...event, ...changes }),
    link,
  ]);
}

beforeAll(async () => {
  await db.exec(readFileSync('tests/fixtures/bootstrap.sql', 'utf8'));
  for (const file of readdirSync('supabase/migrations')
    .filter((f) => f.endsWith('.sql'))
    .sort()) {
    await db.exec(readFileSync(`supabase/migrations/${file}`, 'utf8'));
  }
  await db.exec('grant usage on schema storage to anon, authenticated');
  await db.exec('grant select on storage.objects to anon');
  await db.exec('grant select, insert, delete on storage.objects to authenticated');
  for (const member of [organizer, delegate, firstParticipant, waitingParticipant]) {
    await db.query('insert into auth.users(id,email) values ($1,$2)', [
      member,
      `${member}@test.invalid`,
    ]);
  }
  await db.exec("update public.profiles set onboarded = true, display_name = 'Nombre interno'");
  await db.query("insert into public.member_roles(member_id, role) values ($1, 'organizer')", [
    organizer,
  ]);
  await db.query(
    `insert into public.events(id, slug, title, description, category, starts_at, ends_at, capacity)
     values ($1,'other-event','Evento ajeno','Fixture de permisos','test',now()+interval '1 day',now()+interval '2 days',1)`,
    [otherEvent],
  );
  await db.query(
    `insert into public.event_registrations(id,event_id,member_id,status) values ($1,$2,$3,'confirmed')`,
    [otherRegistration, otherEvent, firstParticipant],
  );
  const created = await saveEvent(organizer, null);
  eventId = created.rows[0].id;
});

afterAll(() => db.close());

describe.sequential('Gestión de eventos en PostgreSQL', () => {
  it('requires attribution before publication and reveals only approved labels', async () => {
    await expect(saveEvent(organizer, eventId, { status: 'published' })).rejects.toThrow(
      'EVENT_ORGANIZER_REQUIRED',
    );
    await queryAs(organizer, "select public.add_event_organizer($1,'igua',null,null)", [eventId]);
    await queryAs(organizer, "select public.add_event_organizer($1,'member',$2,null)", [
      eventId,
      delegate,
    ]);
    await queryAs(
      organizer,
      "select public.add_event_organizer($1,'external',null,'Colectivo de prueba')",
      [eventId],
    );
    const draft = await queryAs(null, 'select * from public.public_event_organizers($1)', [
      eventId,
    ]);
    expect(draft.rows).toEqual([]);
    await expect(saveEvent(organizer, eventId, { status: 'published' }, null)).rejects.toThrow(
      'EVENT_ONLINE_LINK_REQUIRED',
    );
    await saveEvent(organizer, eventId, { status: 'published' });
    const published = await queryAs<{ display_name: string }>(
      null,
      'select * from public.public_event_organizers($1)',
      [eventId],
    );
    expect(published.rows.map(({ display_name }) => display_name).sort()).toEqual([
      'Colectivo de prueba',
      'IGUA.DEV',
    ]);
  });

  it('scopes editing, attendance, organizers, and cover objects to the assignment', async () => {
    const assignments = await queryAs<{ ids: string[] }>(
      delegate,
      'select public.my_managed_event_ids() as ids',
    );
    expect(assignments.rows[0].ids).toEqual([eventId]);
    await saveEvent(delegate, eventId, { title: 'Detalles actualizados', status: 'published' });
    await expect(saveEvent(delegate, eventId, { status: 'cancelled' })).rejects.toThrow(
      'FORBIDDEN',
    );
    await expect(saveEvent(delegate, null)).rejects.toThrow('FORBIDDEN');
    await expect(saveEvent(delegate, otherEvent)).rejects.toThrow('FORBIDDEN');
    await expect(
      queryAs(delegate, 'select public.mark_attendance($1,true)', [otherRegistration]),
    ).rejects.toThrow('FORBIDDEN');
    await expect(
      queryAs(delegate, "select public.add_event_organizer($1,'igua',null,null)", [otherEvent]),
    ).rejects.toThrow('FORBIDDEN');
    const file = `${eventId}/portada.png`;
    await queryAs(delegate, "insert into storage.objects(name,bucket_id) values ($1,'covers')", [
      file,
    ]);
    await queryAs(delegate, 'select public.set_event_cover($1,$2)', [eventId, file]);
    await expect(
      queryAs(delegate, "insert into storage.objects(name,bucket_id) values ($1,'covers')", [
        `${otherEvent}/portada.png`,
      ]),
    ).rejects.toThrow(/row-level security/);
  });

  it('protects the online link and promotes the next participant during removal', async () => {
    await queryAs(firstParticipant, 'select public.register_event($1)', [eventId]);
    await queryAs(waitingParticipant, 'select public.register_event($1)', [eventId]);
    const linkFor = async (member: string) =>
      (
        await queryAs<{ url: string | null }>(member, 'select public.event_online_url($1) as url', [
          eventId,
        ])
      ).rows[0].url;
    expect(await linkFor(delegate)).toBe(joinUrl);
    expect(await linkFor(firstParticipant)).toBe(joinUrl);
    expect(await linkFor(waitingParticipant)).toBeNull();
    await expect(queryAs(null, 'select public.event_online_url($1)', [eventId])).rejects.toThrow(
      /permission denied/,
    );
    const attendees = await queryAs<{ id: string; status: string }>(
      delegate,
      'select * from public.event_participants($1)',
      [eventId],
    );
    const registration = attendees.rows.find(({ status }) => status === 'confirmed')!;
    await queryAs(delegate, 'select public.mark_attendance($1,true)', [registration.id]);
    await queryAs(delegate, 'select public.remove_event_registration($1,$2)', [
      eventId,
      registration.id,
    ]);
    expect(await linkFor(firstParticipant)).toBeNull();
    expect(await linkFor(waitingParticipant)).toBe(joinUrl);
    const denied = await queryAs(delegate, 'select * from public.event_participants($1)', [
      otherEvent,
    ]);
    expect(denied.rows).toEqual([]);
    const audit = await db.query(
      "select 1 from public.audit_logs where action = 'REGISTRATION_REMOVED'",
    );
    expect(audit.rows).toHaveLength(1);
  });

  it('publishes only completed recaps and scopes editorial files to the event manager', async () => {
    const photoPath = `${eventId}/0e02d227-fb27-4435-85e3-012d1970d90b.jpg`;
    const photo =
      "insert into public.event_recap_photos(event_id, object_path, alt_text) values ($1,$2,'Foto de prueba')";
    const agenda =
      "insert into public.event_agenda_items(event_id,starts_at,title) values ($1,now(),'Bloque de prueba')";
    const media =
      "select name from storage.objects where bucket_id = 'event-recap-photos' and name = $1";
    const video = 'select provider from public.event_recap_videos where event_id = $1';

    await expect(queryAs(delegate, agenda, [otherEvent])).rejects.toThrow(/row-level security/);
    await expect(queryAs(firstParticipant, agenda, [eventId])).rejects.toThrow(
      /row-level security/,
    );
    await queryAs(delegate, agenda, [eventId]);
    const publicAgenda = await queryAs(
      null,
      'select title from public.event_agenda_items where event_id = $1',
      [eventId],
    );
    expect(publicAgenda.rows).toEqual([{ title: 'Bloque de prueba' }]);
    await expect(queryAs(delegate, photo, [eventId, photoPath])).rejects.toThrow(
      /row-level security/,
    );

    await queryAs(
      delegate,
      "insert into storage.objects(name,bucket_id) values ($1,'event-recap-photos')",
      [photoPath],
    );
    await queryAs(delegate, photo, [eventId, photoPath]);
    await queryAs(
      delegate,
      "insert into public.event_recap_videos values ($1,'youtube','6Yq7FR3F2Ew')",
      [eventId],
    );
    expect((await queryAs(null, media, [photoPath])).rows).toEqual([]);
    expect((await queryAs(null, video, [eventId])).rows).toEqual([]);
    expect((await queryAs(delegate, media, [photoPath])).rows).toEqual([{ name: photoPath }]);

    await db.query("update public.events set status = 'completed' where id = $1", [eventId]);
    expect((await queryAs(null, media, [photoPath])).rows).toEqual([{ name: photoPath }]);
    expect((await queryAs(null, video, [eventId])).rows).toEqual([{ provider: 'youtube' }]);
    await queryAs(delegate, 'delete from public.event_recap_photos where event_id = $1', [eventId]);
    expect((await queryAs(null, media, [photoPath])).rows).toEqual([]);
    await queryAs(delegate, 'delete from storage.objects where name = $1', [photoPath]);
    expect((await queryAs(delegate, media, [photoPath])).rows).toEqual([]);
    await db.query("update public.events set status = 'published' where id = $1", [eventId]);
  });

  it('revokes assignment promptly and suspensions override assignments', async () => {
    await db.query(
      "insert into private.member_account_states(member_id,status) values ($1,'blocked')",
      [delegate],
    );
    await expect(saveEvent(delegate, eventId)).rejects.toThrow('ACCOUNT_INACTIVE');
    await db.query('delete from private.member_account_states where member_id = $1', [delegate]);
    const assignments = await queryAs<{ id: string }>(
      organizer,
      "select id from public.event_organizers($1) where kind = 'member'",
      [eventId],
    );
    await queryAs(organizer, 'select public.remove_event_organizer($1,$2)', [
      eventId,
      assignments.rows[0].id,
    ]);
    const denied = await queryAs(delegate, 'select * from public.event_participants($1)', [
      eventId,
    ]);
    expect(denied.rows).toEqual([]);
    await expect(saveEvent(delegate, eventId)).rejects.toThrow('FORBIDDEN');
  });
});
