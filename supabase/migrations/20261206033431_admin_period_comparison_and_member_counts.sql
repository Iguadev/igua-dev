create function private.admin_period_comparison(p_days integer) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  end_on date := (current_timestamp at time zone 'America/Argentina/Buenos_Aires')::date;
  start_on date := end_on - p_days;
  previous_on date := start_on - p_days;
  end_at timestamptz := end_on::timestamp at time zone 'America/Argentina/Buenos_Aires';
  start_at timestamptz := start_on::timestamp at time zone 'America/Argentina/Buenos_Aires';
  previous_at timestamptz := previous_on::timestamp at time zone 'America/Argentina/Buenos_Aires';
  accounts jsonb;
  view_totals jsonb;
  registrations jsonb;
  attendance jsonb;
begin
  if not private.is_staff() then raise exception 'FORBIDDEN'; end if;
  if p_days is null or p_days not in (7, 30, 90) then raise exception 'INVALID_PERIOD'; end if;

  if private.is_admin() then
    select jsonb_build_array(
      count(*) filter (where created_at >= start_at),
      count(*) filter (where created_at < start_at)
    ) into accounts
    from public.profiles
    where created_at >= previous_at and created_at < end_at;

    -- The first recorded date can be a partial day. Only show complete windows.
    select jsonb_build_array(
      case when min(viewed_on) < start_on then coalesce(sum(views) filter (
        where viewed_on >= start_on and viewed_on < end_on), 0) end,
      case when min(viewed_on) < previous_on then coalesce(sum(views) filter (
        where viewed_on >= previous_on and viewed_on < start_on), 0) end
    ) into view_totals
    from private.public_page_views_daily;
  end if;

  select jsonb_build_array(
    count(*) filter (where r.created_at >= start_at),
    count(*) filter (where r.created_at < start_at)
  ) into registrations
  from public.event_registrations r
  join public.events e on e.id = r.event_id
  where e.status in ('published', 'completed') and r.status = 'confirmed'
    and r.created_at >= previous_at and r.created_at < end_at;

  select jsonb_build_array(
    count(*) filter (where r.attended_at >= start_at),
    count(*) filter (where r.attended_at < start_at)
  ) into attendance
  from public.event_registrations r
  join public.events e on e.id = r.event_id
  where e.status in ('published', 'completed') and r.status = 'confirmed'
    and r.attended_at >= previous_at and r.attended_at < end_at;

  return jsonb_build_object(
    'currentStart', start_on, 'currentEnd', end_on - 1,
    'previousStart', previous_on, 'previousEnd', start_on - 1,
    'accounts', accounts, 'pageViews', view_totals, 'registrations', registrations, 'attendance', attendance
  );
end;
$$;

create function public.admin_period_comparison(p_days integer) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select private.admin_period_comparison(p_days);
$$;

revoke all on function private.admin_period_comparison(integer), public.admin_period_comparison(integer)
  from public, anon, authenticated, service_role;
grant execute on function private.admin_period_comparison(integer), public.admin_period_comparison(integer)
  to authenticated;

create function private.admin_member_matches(p_search text, p_role text, p_status text, p_group text)
returns table(id uuid, display_name text, city text, created_at timestamptz, roles text[], status text,
  deletion_requested_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'FORBIDDEN'; end if;
  if p_group is not null and p_group not in ('team', 'members') then raise exception 'INVALID_MEMBER_GROUP'; end if;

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
    and (p_group is null or (p_group = 'team') = coalesce(r.roles && array['admin', 'organizer', 'contributor'], false));
end;
$$;

create or replace function private.admin_member_list(p_search text, p_role text, p_status text, p_page integer, p_group text)
returns table(id uuid, display_name text, city text, created_at timestamptz, roles text[], status text,
  deletion_requested_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from private.admin_member_matches(p_search, p_role, p_status, p_group)
  order by created_at desc, id
  offset (greatest(1, least(p_page, 100000)) - 1) * 25 limit 26;
$$;

create function public.admin_member_matches(p_search text, p_role text, p_status text, p_group text)
returns table(id uuid, display_name text, city text, created_at timestamptz, roles text[], status text,
  deletion_requested_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from private.admin_member_matches(p_search, p_role, p_status, p_group);
$$;

revoke all on function private.admin_member_matches(text, text, text, text),
  public.admin_member_matches(text, text, text, text) from public, anon, authenticated, service_role;
grant execute on function private.admin_member_matches(text, text, text, text),
  public.admin_member_matches(text, text, text, text) to authenticated;
