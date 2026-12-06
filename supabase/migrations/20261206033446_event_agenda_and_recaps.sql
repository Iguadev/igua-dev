create table public.event_agenda_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz,
  title text not null check (char_length(btrim(title)) between 2 and 150),
  description text check (char_length(description) <= 1200),
  check (ends_at is null or ends_at > starts_at)
);
create index event_agenda_items_order on public.event_agenda_items(event_id, starts_at, id);

create table public.event_recap_photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  object_path text not null unique
    check (split_part(object_path, '/', 1) = event_id::text
      and split_part(object_path, '/', 2) ~ '^[0-9a-f-]+[.](jpg|png|webp)$'
      and split_part(object_path, '/', 3) = ''),
  alt_text text not null check (char_length(btrim(alt_text)) between 2 and 240),
  caption text check (char_length(caption) <= 300),
  created_at timestamptz not null default now()
);
create index event_recap_photos_order on public.event_recap_photos(event_id, created_at, id);

create table public.event_recap_videos (
  event_id uuid primary key references public.events(id) on delete cascade,
  provider text not null check (provider in ('youtube', 'vimeo')),
  video_id text not null check (
    (provider = 'youtube' and video_id ~ '^[A-Za-z0-9_-]{11}$')
    or (provider = 'vimeo' and video_id ~ '^[0-9]{1,12}$')
  )
);

alter table public.event_agenda_items enable row level security;
alter table public.event_recap_photos enable row level security;
alter table public.event_recap_videos enable row level security;
revoke all on public.event_agenda_items, public.event_recap_photos, public.event_recap_videos
  from public, anon, authenticated, service_role;
grant select on public.event_agenda_items, public.event_recap_photos, public.event_recap_videos
  to anon, authenticated;
grant insert, update, delete on public.event_agenda_items, public.event_recap_videos to authenticated;
grant insert, delete on public.event_recap_photos to authenticated;

create policy event_agenda_read on public.event_agenda_items for select to anon, authenticated
  using (exists (select 1 from public.events e where e.id = event_id));
create policy event_agenda_manage on public.event_agenda_items for all to authenticated
  using (private.can_manage_event(event_id))
  with check (private.can_manage_event(event_id));

create function private.event_recap_visible(p_event uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.events e where e.id = p_event and (
      private.can_manage_event(e.id)
      or e.status = 'completed'
      or (e.status = 'published' and e.ends_at <= now())
    )
  )
$$;
revoke all on function private.event_recap_visible(uuid) from public, anon, authenticated, service_role;
grant execute on function private.event_recap_visible(uuid) to anon, authenticated;

create policy event_recap_video_read on public.event_recap_videos for select to anon, authenticated
  using (private.event_recap_visible(event_id));
create policy event_recap_video_manage on public.event_recap_videos for all to authenticated
  using (private.can_manage_event(event_id))
  with check (private.can_manage_event(event_id));

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('event-recap-photos', 'event-recap-photos', false, 2097152,
  array['image/jpeg', 'image/png', 'image/webp']);

create policy event_recap_photo_read on public.event_recap_photos for select to anon, authenticated
  using (private.event_recap_visible(event_id));
create policy event_recap_photo_add on public.event_recap_photos for insert to authenticated
  with check (private.can_manage_event(event_id) and exists (
    select 1 from storage.objects o where o.bucket_id = 'event-recap-photos' and o.name = object_path
  ));
create policy event_recap_photo_remove on public.event_recap_photos for delete to authenticated
  using (private.can_manage_event(event_id));

create policy event_recap_storage_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'event-recap-photos' and exists (
    select 1 from public.event_recap_photos photo where photo.object_path = name
  ));
create policy event_recap_storage_manage_read on storage.objects for select to authenticated
  using (bucket_id = 'event-recap-photos' and private.can_manage_event_cover(name));
create policy event_recap_storage_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'event-recap-photos' and private.can_manage_event_cover(name));
create policy event_recap_storage_cleanup on storage.objects for delete to authenticated
  using (bucket_id = 'event-recap-photos' and private.can_manage_event_cover(name) and not exists (
    select 1 from public.event_recap_photos photo where photo.object_path = name
  ));
