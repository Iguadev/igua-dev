create table private.member_account_states (
  member_id uuid primary key references public.profiles(id) on delete cascade,
  status text not null check (status in ('suspended', 'blocked', 'disabled')),
  suspended_until timestamptz,
  check ((status = 'suspended') = (suspended_until is not null))
);
alter table private.member_account_states enable row level security;
revoke all on private.member_account_states from public, anon, authenticated, service_role;

create function private.account_is_active(p_member uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_member is not null and not exists (
    select 1 from private.member_account_states s
    where s.member_id = p_member and (s.status <> 'suspended' or s.suspended_until > now())
  );
$$;

create function private.account_session_active() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.account_is_active(auth.uid());
$$;
create function public.account_session_active() returns boolean
language sql stable security invoker set search_path = '' as $$
  select private.account_session_active();
$$;

create function public.account_can_sign_in(p_member uuid) returns boolean
language sql stable security invoker set search_path = '' as $$
  select private.account_is_active(p_member);
$$;

revoke all on function private.account_is_active(uuid), private.account_session_active(),
  public.account_session_active(), public.account_can_sign_in(uuid) from public, anon, authenticated, service_role;
grant execute on function private.account_is_active(uuid), public.account_can_sign_in(uuid) to service_role;
grant execute on function private.account_session_active(), public.account_session_active() to authenticated;

create or replace function private.has_role(roles text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.account_is_active(auth.uid()) and exists (
    select 1 from public.member_roles where member_id = auth.uid() and role = any(roles)
  );
$$;

create or replace function private.enforce_member_limit(p_scope text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if not private.account_is_active(auth.uid()) then raise exception 'ACCOUNT_INACTIVE'; end if;
  if not private.consume_rate_limit('member:' || auth.uid()::text || ':' || p_scope, 30, 600) then
    raise exception 'RATE_LIMITED';
  end if;
end;
$$;
revoke all on function private.enforce_member_limit(text) from public, anon, authenticated, service_role;

create or replace function private.is_project_member(p_project uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.account_is_active(auth.uid()) and exists (
    select 1 from public.project_members
    where project_id = p_project and member_id = auth.uid() and state = 'accepted'
  );
$$;

create or replace function private.request_deletion() returns void
language plpgsql security definer set search_path = '' as $$
declare
  member uuid := auth.uid();
begin
  if member is null then raise exception 'AUTH_REQUIRED'; end if;
  if not private.account_is_active(member) then raise exception 'ACCOUNT_INACTIVE'; end if;
  update public.profiles set public_profile = false where id = member;
  update public.member_preferences set deletion_requested_at = now() where member_id = member;
end;
$$;

-- Keep public reads and require an active account for privileges based on identity.
alter policy profile_read on public.profiles to anon, authenticated
  using (public_profile or ((select auth.uid()) = id and (select private.account_session_active()))
    or (select private.is_staff()));
-- Anonymous reads also evaluate the public profile policy. The helper only reports the caller's own state.
grant execute on function private.account_session_active() to anon;
alter policy preferences_read on public.member_preferences
  using ((select private.account_session_active()) and (member_id = (select auth.uid()) or (select private.is_admin())));
alter policy member_interests_read on public.member_interests
  using ((select private.account_session_active()) and member_id = (select auth.uid()));
alter policy roles_read on public.member_roles
  using ((select private.account_session_active()) and (member_id = (select auth.uid()) or (select private.is_admin())));
alter policy projects_member_read on public.projects
  using ((select private.account_session_active()) and (owner_id = (select auth.uid())
    or (select private.is_admin()) or private.is_project_member(id)));
alter policy project_members_read on public.project_members
  using ((select private.account_session_active()) and (member_id = (select auth.uid()) or (select private.is_admin())));
alter policy avatar_read on storage.objects
  using (bucket_id = 'avatars' and (select private.account_session_active()) and (storage.foldername(name))[1] = (select auth.uid())::text);
alter policy avatar_insert on storage.objects
  with check (bucket_id = 'avatars' and (select private.account_session_active()) and (storage.foldername(name))[1] = (select auth.uid())::text);
alter policy avatar_update on storage.objects
  using (bucket_id = 'avatars' and (select private.account_session_active()) and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (select private.account_session_active()) and (storage.foldername(name))[1] = (select auth.uid())::text);
alter policy avatar_delete on storage.objects
  using (bucket_id = 'avatars' and (select private.account_session_active()) and (storage.foldername(name))[1] = (select auth.uid())::text);

create function private.prevent_last_active_admin_loss(p_member uuid) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if private.account_is_active(p_member) and exists (
    select 1 from public.member_roles where member_id = p_member and role = 'admin'
  ) and not exists (
    select 1 from public.member_roles
    where member_id <> p_member and role = 'admin' and private.account_is_active(member_id)
  ) then
    raise exception 'LAST_ACTIVE_ADMIN';
  end if;
end;
$$;
revoke all on function private.prevent_last_active_admin_loss(uuid) from public, anon, authenticated, service_role;

create or replace function private.set_role(p_member uuid, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() or p_role is null or p_role not in ('member', 'contributor', 'organizer', 'admin') then
    raise exception 'FORBIDDEN';
  end if;
  perform pg_advisory_xact_lock(7243981);
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  if p_member = auth.uid() and p_role <> 'admin' then raise exception 'SELF_DEMOTION_DISABLED'; end if;
  if p_role <> 'admin' then perform private.prevent_last_active_admin_loss(p_member); end if;
  if not exists (select 1 from public.profiles where id = p_member) then raise exception 'MEMBER_NOT_FOUND'; end if;
  delete from public.member_roles where member_id = p_member and role <> p_role;
  insert into public.member_roles(member_id, role) values (p_member, p_role) on conflict do nothing;
  insert into public.audit_logs(actor_id, action, table_name, record_id, details)
  values (auth.uid(), 'MEMBER_ROLE', 'member_roles', p_member, jsonb_build_object('role', p_role));
end;
$$;

create function private.admin_set_member_status(p_member uuid, p_status text, p_until timestamptz, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  -- Share the role-change lock so an administrator cannot lose access during another change.
  perform pg_advisory_xact_lock(7243981);
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  if p_status is null or p_status not in ('active', 'suspended', 'blocked', 'disabled')
    or (p_status = 'suspended' and (p_until is null or not isfinite(p_until) or p_until <= now()))
    or (p_status <> 'suspended' and p_until is not null)
    or coalesce(char_length(btrim(p_reason)), 0) not between 3 and 500 then
    raise exception 'INVALID_ACCOUNT_STATUS';
  end if;
  if not exists (select 1 from public.profiles where id = p_member) then raise exception 'MEMBER_NOT_FOUND'; end if;
  if p_status = 'active' then
    delete from private.member_account_states where member_id = p_member;
  else
    perform private.prevent_last_active_admin_loss(p_member);
    if p_member = auth.uid() then raise exception 'SELF_RESTRICTION_DISABLED'; end if;
    insert into private.member_account_states(member_id, status, suspended_until)
    values (p_member, p_status, p_until)
    on conflict (member_id) do update set status = excluded.status, suspended_until = excluded.suspended_until;
  end if;
  insert into public.audit_logs(actor_id, action, table_name, record_id, details)
  values (auth.uid(), 'MEMBER_STATUS', 'member_account_states', p_member,
    jsonb_strip_nulls(jsonb_build_object('status', p_status, 'suspended_until', p_until, 'reason', btrim(p_reason))));
end;
$$;

create function public.admin_set_member_status(p_member uuid, p_status text, p_until timestamptz, p_reason text)
returns void language sql security invoker set search_path = '' as $$
  select private.admin_set_member_status(p_member, p_status, p_until, p_reason);
$$;

create function private.admin_member_list(p_search text, p_role text, p_status text, p_page integer)
returns table(id uuid, display_name text, city text, created_at timestamptz, roles text[], status text,
  deletion_requested_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  return query
  select p.id, p.display_name, p.city, p.created_at, coalesce(r.roles, array[]::text[]),
    coalesce(s.status, 'active'), f.deletion_requested_at
  from public.profiles p
  left join public.member_preferences f on f.member_id = p.id
  left join private.member_account_states s on s.member_id = p.id
    and (s.status <> 'suspended' or s.suspended_until > now())
  left join lateral (
    select array_agg(m.role order by m.role) as roles
    from public.member_roles m where m.member_id = p.id
  ) r on true
  where (coalesce(p_search, '') = '' or strpos(lower(p.display_name), lower(left(p_search, 80))) > 0)
    and (p_role is null or p_role = any(r.roles))
    and (p_status is null or p_status = coalesce(s.status, 'active'))
  order by p.created_at desc, p.id
  offset (greatest(1, least(p_page, 100000)) - 1) * 25 limit 26;
end;
$$;

create function public.admin_member_list(p_search text, p_role text, p_status text, p_page integer)
returns table(id uuid, display_name text, city text, created_at timestamptz, roles text[], status text,
  deletion_requested_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from private.admin_member_list(p_search, p_role, p_status, p_page);
$$;

create function private.admin_member_account(p_member uuid)
returns table(status text, suspended_until timestamptz, verified_email text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  return query
  select coalesce(s.status, 'active'), s.suspended_until, a.verified_email
  from public.profiles p
  left join private.member_account_states s on s.member_id = p.id
    and (s.status <> 'suspended' or s.suspended_until > now())
  left join private.pollar_accounts a on a.auth_user_id = p.id
  where p.id = p_member;
end;
$$;

create function public.admin_member_account(p_member uuid)
returns table(status text, suspended_until timestamptz, verified_email text)
language sql stable security invoker set search_path = '' as $$
  select * from private.admin_member_account(p_member);
$$;

create function private.admin_update_member_profile(p_member uuid, p_data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  new_name text := btrim(p_data->>'display_name');
  new_city text := btrim(p_data->>'city');
  new_country text := nullif(btrim(p_data->>'country'), '');
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  if new_name is null or new_city is null or char_length(new_name) > 80 or char_length(new_city) > 100
    or (new_country is not null and new_country !~ '^[A-Z]{2}$')
    or char_length(coalesce(p_data->>'bio', '')) > 500
    or greatest(char_length(p_data->>'github_url'), char_length(p_data->>'linkedin_url'), char_length(p_data->>'website')) > 500
    or coalesce(p_data->>'experience', '') not in ('starting', 'student', 'junior', 'mid', 'senior') then
    raise exception 'INVALID_PROFILE';
  end if;
  update public.profiles set display_name = new_name, city = new_city, experience = p_data->>'experience',
    bio = coalesce(p_data->>'bio', ''), github_url = nullif(p_data->>'github_url', ''),
    linkedin_url = nullif(p_data->>'linkedin_url', ''), website = nullif(p_data->>'website', '')
  where id = p_member;
  if not found then raise exception 'MEMBER_NOT_FOUND'; end if;
  if p_data ? 'country' then
    update public.member_preferences set country = new_country where member_id = p_member;
  end if;
  insert into public.audit_logs(actor_id, action, table_name, record_id)
  values (auth.uid(), 'MEMBER_PROFILE', 'profiles', p_member);
end;
$$;

create function public.admin_update_member_profile(p_member uuid, p_data jsonb) returns void
language sql security invoker set search_path = '' as $$
  select private.admin_update_member_profile(p_member, p_data);
$$;

revoke all on function private.admin_set_member_status(uuid, text, timestamptz, text), public.admin_set_member_status(uuid, text, timestamptz, text),
  private.admin_member_list(text, text, text, integer), public.admin_member_list(text, text, text, integer),
  private.admin_member_account(uuid), public.admin_member_account(uuid),
  private.admin_update_member_profile(uuid, jsonb), public.admin_update_member_profile(uuid, jsonb)
from public, anon, authenticated, service_role;
grant execute on function private.admin_set_member_status(uuid, text, timestamptz, text), public.admin_set_member_status(uuid, text, timestamptz, text),
  private.admin_member_list(text, text, text, integer), public.admin_member_list(text, text, text, integer),
  private.admin_member_account(uuid), public.admin_member_account(uuid),
  private.admin_update_member_profile(uuid, jsonb), public.admin_update_member_profile(uuid, jsonb)
to authenticated;
