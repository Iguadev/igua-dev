alter table public.events
  add column modality text check (modality in ('in_person', 'online', 'hybrid'));

-- An existing venue is evidence of an in-person event. Leave all other legacy
-- events unspecified until staff explicitly chooses a modality.
update public.events set modality = 'in_person' where venue_id is not null;

create table private.event_creators (
  event_id uuid primary key references public.events on delete cascade,
  member_id uuid references public.profiles on delete set null
);
insert into private.event_creators(event_id, member_id)
select id, organizer_id from public.events where organizer_id is not null;
alter table private.event_creators enable row level security;
revoke all on private.event_creators from public, anon, authenticated, service_role;
alter table public.events drop column organizer_id;

create table private.event_organizers (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events on delete cascade,
  kind text not null check (kind in ('igua', 'member', 'external')),
  member_id uuid references public.profiles on delete cascade,
  attribution_name text check (char_length(btrim(attribution_name)) between 2 and 150),
  created_at timestamptz not null default now(),
  check (
    (kind = 'igua' and member_id is null and attribution_name is null)
    or (kind = 'member' and member_id is not null)
    or (kind = 'external' and member_id is null and attribution_name is not null)
  )
);
create unique index event_organizers_igua on private.event_organizers(event_id)
  where kind = 'igua';
create unique index event_organizers_member on private.event_organizers(member_id, event_id)
  where member_id is not null;
create unique index event_organizers_external
  on private.event_organizers(event_id, lower(attribution_name)) where kind = 'external';
create index event_organizers_event on private.event_organizers(event_id, created_at, id);

create table private.event_online_links (
  event_id uuid primary key references public.events on delete cascade,
  join_url text not null check (
    char_length(join_url) <= 2048 and join_url ~ '^https://[^[:space:]]+$'
  )
);
alter table private.event_organizers enable row level security;
alter table private.event_online_links enable row level security;
revoke all on private.event_organizers, private.event_online_links
from public, anon, authenticated, service_role;

create function private.can_manage_event(p_event uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and private.account_is_active(auth.uid()) and (
    private.is_staff() or exists (
      select 1 from private.event_organizers o
      where o.event_id = p_event and o.member_id = auth.uid()
    )
  )
$$;

create function private.my_managed_event_ids() returns uuid[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(o.event_id order by o.event_id), array[]::uuid[])
  from private.event_organizers o
  where o.member_id = auth.uid() and private.account_is_active(auth.uid())
$$;
create function public.my_managed_event_ids() returns uuid[]
language sql stable security invoker set search_path = '' as $$
  select private.my_managed_event_ids()
$$;

drop policy event_read on public.events;
create policy event_read on public.events for select to anon, authenticated using (
  status <> 'draft' or private.can_manage_event(id)
);
alter policy venues_read on public.venues using (
  (select private.is_staff())
  or exists (select 1 from public.events e where e.venue_id = public.venues.id)
);
drop policy registration_read on public.event_registrations;
create policy registration_read on public.event_registrations for select to authenticated using (
  (member_id = (select auth.uid()) and (select private.account_session_active()))
  or (select private.is_staff())
);

create function private.can_manage_event_cover(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when split_part(p_name, '/', 1) ~ '^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$'
      and split_part(p_name, '/', 2) <> '' and split_part(p_name, '/', 3) = ''
    then private.can_manage_event(split_part(p_name, '/', 1)::uuid)
    else false
  end
$$;
create policy covers_event_read on storage.objects for select to authenticated using (
  bucket_id = 'covers' and private.can_manage_event_cover(name)
);
create policy covers_event_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'covers' and private.can_manage_event_cover(name)
);
create policy covers_event_cleanup on storage.objects for delete to authenticated using (
  bucket_id = 'covers' and private.can_manage_event_cover(name)
  and not exists (select 1 from public.events e where e.cover_path = name)
);

create function private.check_event_publication() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'published' and auth.uid() is not null then
    if tg_op = 'INSERT' or old.status <> 'published' then
      if new.modality is null then raise exception 'EVENT_MODALITY_REQUIRED'; end if;
      if not exists (select 1 from private.event_organizers o where o.event_id = new.id) then
        raise exception 'EVENT_ORGANIZER_REQUIRED';
      end if;
    end if;
    if new.modality in ('in_person', 'hybrid') and new.venue_id is null then
      raise exception 'EVENT_VENUE_REQUIRED';
    end if;
    if new.modality in ('online', 'hybrid') and not exists (
      select 1 from private.event_online_links l where l.event_id = new.id
    ) then raise exception 'EVENT_ONLINE_LINK_REQUIRED'; end if;
  end if;
  if new.modality = 'online' and new.venue_id is not null then
    raise exception 'EVENT_ONLINE_VENUE';
  end if;
  return new;
end $$;
create trigger event_publication_guard before insert or update on public.events
  for each row execute function private.check_event_publication();

create function private.save_managed_event(p_event uuid, p_data jsonb, p_online_url text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  event public.events;
  saved_event_id uuid;
  global_staff boolean;
  new_status text;
  mode text := nullif(p_data->>'modality', '');
  venue uuid := nullif(p_data->>'venue_id', '')::uuid;
begin
  perform private.enforce_member_limit('event-management');
  global_staff := private.is_staff();
  new_status := nullif(p_data->>'status', '');
  if mode = 'online' then venue := null; end if;
  if char_length(p_data->>'slug') > 160
    or char_length(p_data->>'category') not between 2 and 60
    or char_length(p_data->>'description') not between 20 and 15000
    or char_length(p_data->>'recap') > 15000
  then raise exception 'INVALID_EVENT'; end if;

  if p_event is null then
    if not global_staff then raise exception 'FORBIDDEN'; end if;
    if mode is null then raise exception 'EVENT_MODALITY_REQUIRED'; end if;
    insert into public.events(
      slug, title, description, category, starts_at, ends_at, venue_id, capacity,
      registration_opens_at, registration_closes_at, status, registration_status,
      recap, modality
    ) values (
      p_data->>'slug', p_data->>'title', p_data->>'description', p_data->>'category',
      (p_data->>'starts_at')::timestamptz, (p_data->>'ends_at')::timestamptz, venue,
      (p_data->>'capacity')::integer, nullif(p_data->>'registration_opens_at', '')::timestamptz,
      nullif(p_data->>'registration_closes_at', '')::timestamptz, 'draft',
      p_data->>'registration_status', p_data->>'recap', mode
    ) returning id into saved_event_id;
    insert into private.event_creators(event_id, member_id) values (saved_event_id, auth.uid());
  else
    select * into event from public.events e where e.id = p_event for update;
    if not found or not private.can_manage_event(p_event) then raise exception 'FORBIDDEN'; end if;
    if not global_staff and new_status is not null and event.status <> new_status then
      raise exception 'FORBIDDEN';
    end if;
    if (event.modality is not null or (event.status = 'draft' and new_status = 'published'))
      and mode is null then raise exception 'EVENT_MODALITY_REQUIRED'; end if;
    if not global_staff and venue is not null and venue is distinct from event.venue_id
      and not exists (
        select 1 from public.events e where e.venue_id = venue
          and (e.status <> 'draft' or private.can_manage_event(e.id))
      ) then raise exception 'EVENT_VENUE_REQUIRED'; end if;
    saved_event_id := event.id;
  end if;

  if mode in ('online', 'hybrid') and nullif(p_online_url, '') is not null then
    insert into private.event_online_links(event_id, join_url) values (saved_event_id, p_online_url)
    on conflict on constraint event_online_links_pkey do update set join_url = excluded.join_url;
  else
    delete from private.event_online_links l where l.event_id = saved_event_id;
  end if;

  if p_event is not null then
    update public.events set
      slug = p_data->>'slug', title = p_data->>'title', description = p_data->>'description',
      category = p_data->>'category', starts_at = (p_data->>'starts_at')::timestamptz,
      ends_at = (p_data->>'ends_at')::timestamptz, venue_id = venue,
      capacity = (p_data->>'capacity')::integer,
      registration_opens_at = nullif(p_data->>'registration_opens_at', '')::timestamptz,
      registration_closes_at = nullif(p_data->>'registration_closes_at', '')::timestamptz,
      status = coalesce(new_status, event.status), registration_status = p_data->>'registration_status',
      recap = p_data->>'recap', modality = mode
    where id = event.id;
  end if;
  return saved_event_id;
end $$;
create function public.save_managed_event(p_event uuid, p_data jsonb, p_online_url text)
returns uuid language sql security invoker set search_path = '' as $$
  select private.save_managed_event(p_event, p_data, p_online_url)
$$;

create function private.set_event_cover(p_event uuid, p_cover_path text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.enforce_member_limit('event-cover');
  perform 1 from public.events where id = p_event for update;
  if not found or not private.can_manage_event(p_event) then raise exception 'FORBIDDEN'; end if;
  if split_part(p_cover_path, '/', 1) <> p_event::text or not exists (
      select 1 from storage.objects where bucket_id = 'covers' and name = p_cover_path
    ) then raise exception 'INVALID_EVENT_COVER'; end if;
  update public.events set cover_path = p_cover_path where id = p_event;
end $$;
create function public.set_event_cover(p_event uuid, p_cover_path text) returns void
language sql security invoker set search_path = '' as $$
  select private.set_event_cover(p_event, p_cover_path)
$$;

create function private.add_event_organizer(
  p_event uuid, p_kind text, p_member uuid, p_name text
) returns void language plpgsql security definer set search_path = '' as $$
declare assignment uuid;
begin
  perform private.enforce_member_limit('event-organizers');
  if not private.is_staff() then raise exception 'FORBIDDEN'; end if;
  perform 1 from public.events where id = p_event for update;
  if not found then raise exception 'EVENT_NOT_FOUND'; end if;
  if p_kind = 'member' and (p_member is null or not private.account_is_active(p_member)) then
    raise exception 'INVALID_ORGANIZER';
  end if;
  insert into private.event_organizers(event_id, kind, member_id, attribution_name)
  values (p_event, p_kind, p_member, nullif(btrim(p_name), ''))
  returning id into assignment;
  insert into public.audit_logs(actor_id, action, table_name, record_id, details)
  values (auth.uid(), 'EVENT_ORGANIZER_ADDED', 'event_organizers', assignment,
    jsonb_build_object('event_id', p_event, 'kind', p_kind, 'member_id', p_member));
end $$;
create function public.add_event_organizer(p_event uuid, p_kind text, p_member uuid, p_name text)
returns void language sql security invoker set search_path = '' as $$
  select private.add_event_organizer(p_event, p_kind, p_member, p_name)
$$;

create function private.remove_event_organizer(p_event uuid, p_organizer uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  event_status text;
  removed private.event_organizers;
begin
  perform private.enforce_member_limit('event-organizers');
  if not private.is_staff() then raise exception 'FORBIDDEN'; end if;
  select status into event_status from public.events where id = p_event for update;
  if not found then raise exception 'EVENT_NOT_FOUND'; end if;
  delete from private.event_organizers where id = p_organizer and event_id = p_event
    returning * into removed;
  if not found then return; end if;
  if event_status = 'published' and not exists (
    select 1 from private.event_organizers where event_id = p_event
  ) then raise exception 'EVENT_ORGANIZER_REQUIRED'; end if;
  insert into public.audit_logs(actor_id, action, table_name, record_id, details)
  values (auth.uid(), 'EVENT_ORGANIZER_REMOVED', 'event_organizers', removed.id,
    jsonb_build_object('event_id', p_event, 'kind', removed.kind, 'member_id', removed.member_id));
end $$;
create function public.remove_event_organizer(p_event uuid, p_organizer uuid) returns void
language sql security invoker set search_path = '' as $$
  select private.remove_event_organizer(p_event, p_organizer)
$$;

create function private.event_organizers(p_event uuid)
returns table(id uuid, kind text, member_id uuid, display_name text, attribution_name text)
language sql stable security definer set search_path = '' as $$
  select o.id, o.kind, o.member_id,
    case when o.kind = 'igua' then 'IGUA.DEV' else coalesce(p.display_name, o.attribution_name) end,
    o.attribution_name
  from private.event_organizers o
  left join public.profiles p on p.id = o.member_id
  where o.event_id = p_event and private.is_staff()
  order by o.created_at, o.id
$$;
create function public.event_organizers(p_event uuid)
returns table(id uuid, kind text, member_id uuid, display_name text, attribution_name text)
language sql stable security invoker set search_path = '' as $$
  select * from private.event_organizers(p_event)
$$;

create function private.public_event_organizers(p_event uuid)
returns table(kind text, display_name text)
language sql stable security definer set search_path = '' as $$
  select o.kind, case when o.kind = 'igua' then 'IGUA.DEV' else o.attribution_name end
  from private.event_organizers o join public.events e on e.id = o.event_id
  where e.id = p_event and (e.status <> 'draft' or private.can_manage_event(e.id))
    and (o.kind = 'igua' or o.attribution_name is not null)
    and not exists (
      select 1 from public.member_preferences p
      where p.member_id = o.member_id and p.deletion_requested_at is not null
    )
  order by o.created_at, o.id
$$;
create function public.public_event_organizers(p_event uuid)
returns table(kind text, display_name text)
language sql stable security invoker set search_path = '' as $$
  select * from private.public_event_organizers(p_event)
$$;

create function private.event_online_url(p_event uuid) returns text
language sql stable security definer set search_path = '' as $$
  select l.join_url from private.event_online_links l join public.events e on e.id = l.event_id
  where l.event_id = p_event and (
    private.can_manage_event(p_event)
    or (auth.uid() is not null and private.account_is_active(auth.uid())
      and e.status in ('published', 'completed')
      and exists (
        select 1 from public.event_registrations r where r.event_id = p_event
          and r.member_id = auth.uid() and r.status = 'confirmed'
      )
    )
  )
$$;
create function public.event_online_url(p_event uuid) returns text
language sql stable security invoker set search_path = '' as $$
  select private.event_online_url(p_event)
$$;

create function private.event_participants(p_event uuid)
returns table(id uuid, display_name text, city text, status text, created_at timestamptz, attended_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, p.display_name, p.city, r.status, r.created_at, r.attended_at
  from public.event_registrations r join public.profiles p on p.id = r.member_id
  where r.event_id = p_event and private.can_manage_event(p_event)
$$;
create function public.event_participants(p_event uuid)
returns table(id uuid, display_name text, city text, status text, created_at timestamptz, attended_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from private.event_participants(p_event)
$$;

-- The handlers acquire the event lock before entering this routine.
create function private.apply_registration_cancellation(event public.events, registration public.event_registrations)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  promoted public.event_registrations;
  payload jsonb;
begin
  if registration.id is null or registration.status = 'cancelled' then return; end if;
  payload := jsonb_build_object('title', event.title, 'slug', event.slug,
    'starts_at', event.starts_at, 'time_zone', event.time_zone);
  update public.event_registrations set status = 'cancelled', attended_at = null
  where id = registration.id;
  insert into private.email_outbox(registration_id, kind, recipient_id, payload)
  values (registration.id, 'cancelled', registration.member_id, payload);

  if registration.status = 'confirmed' and event.status = 'published' and now() < event.starts_at then
    select * into promoted from public.event_registrations
    where event_id = event.id and status = 'waitlisted'
    order by created_at, id limit 1 for update;
    if found then
      update public.event_registrations set status = 'confirmed' where id = promoted.id;
      insert into private.email_outbox(registration_id, kind, recipient_id, payload)
      values (promoted.id, 'promoted', promoted.member_id, payload);
    end if;
  end if;
end $$;

create or replace function private.cancel_registration(p_event uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  event public.events;
  registration public.event_registrations;
begin
  perform private.enforce_member_limit('write');
  select * into event from public.events where id = p_event for update;
  if not found or now() >= event.starts_at or event.status = 'completed' then
    raise exception 'CANCELLATION_CLOSED';
  end if;
  select * into registration from public.event_registrations
    where event_id = p_event and member_id = auth.uid();
  perform private.apply_registration_cancellation(event, registration);
end $$;

create function private.remove_event_registration(p_event uuid, p_registration uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  event public.events;
  registration public.event_registrations;
begin
  perform private.enforce_member_limit('event-attendance');
  select * into event from public.events where id = p_event for update;
  if not found or not private.can_manage_event(p_event) then raise exception 'FORBIDDEN'; end if;
  select * into registration from public.event_registrations
    where id = p_registration and event_id = p_event;
  if not found then raise exception 'REGISTRATION_NOT_FOUND'; end if;
  if registration.status = 'cancelled' then return; end if;
  perform private.apply_registration_cancellation(event, registration);
  insert into public.audit_logs(actor_id, action, table_name, record_id, details)
  values (auth.uid(), 'REGISTRATION_REMOVED', 'event_registrations', registration.id,
    jsonb_build_object('event_id', p_event, 'previous_status', registration.status));
end $$;
create function public.remove_event_registration(p_event uuid, p_registration uuid) returns void
language sql security invoker set search_path = '' as $$
  select private.remove_event_registration(p_event, p_registration)
$$;

create or replace function private.mark_attendance(p_registration uuid, p_attended boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare event uuid;
begin
  perform private.enforce_member_limit('event-attendance');
  select e.id into event from public.events e
    join public.event_registrations r on r.event_id = e.id
    where r.id = p_registration for update of e;
  if not found or not private.can_manage_event(event) then raise exception 'FORBIDDEN'; end if;
  update public.event_registrations set attended_at = case when p_attended then now() else null end
  where id = p_registration and status = 'confirmed';
  if not found then return; end if;
  insert into public.audit_logs(actor_id, action, table_name, record_id, details)
  values (auth.uid(), 'ATTENDANCE', 'event_registrations', p_registration,
    jsonb_build_object('event_id', event, 'attended', p_attended));
end $$;

revoke all on function private.can_manage_event(uuid), private.my_managed_event_ids(),
  private.can_manage_event_cover(text), private.check_event_publication(),
  private.save_managed_event(uuid, jsonb, text), private.set_event_cover(uuid, text),
  private.add_event_organizer(uuid, text, uuid, text), private.remove_event_organizer(uuid, uuid),
  private.event_organizers(uuid), private.public_event_organizers(uuid),
  private.event_online_url(uuid), private.event_participants(uuid),
  private.apply_registration_cancellation(public.events, public.event_registrations),
  private.remove_event_registration(uuid, uuid)
from public, anon, authenticated, service_role;

revoke all on function public.my_managed_event_ids(), public.save_managed_event(uuid, jsonb, text),
  public.set_event_cover(uuid, text), public.add_event_organizer(uuid, text, uuid, text),
  public.remove_event_organizer(uuid, uuid), public.event_organizers(uuid),
  public.public_event_organizers(uuid), public.event_online_url(uuid), public.event_participants(uuid),
  public.remove_event_registration(uuid, uuid)
from public, anon, authenticated, service_role;

grant execute on function private.can_manage_event(uuid), private.public_event_organizers(uuid),
  public.public_event_organizers(uuid)
to anon, authenticated;
grant execute on function private.my_managed_event_ids(), private.can_manage_event_cover(text),
  private.save_managed_event(uuid, jsonb, text), private.set_event_cover(uuid, text),
  private.add_event_organizer(uuid, text, uuid, text), private.remove_event_organizer(uuid, uuid),
  private.event_organizers(uuid), private.event_online_url(uuid), private.event_participants(uuid),
  private.remove_event_registration(uuid, uuid), public.my_managed_event_ids(),
  public.save_managed_event(uuid, jsonb, text), public.set_event_cover(uuid, text),
  public.add_event_organizer(uuid, text, uuid, text), public.remove_event_organizer(uuid, uuid),
  public.event_organizers(uuid), public.event_online_url(uuid), public.event_participants(uuid),
  public.remove_event_registration(uuid, uuid)
to authenticated;
