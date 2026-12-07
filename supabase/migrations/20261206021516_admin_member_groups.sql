create function private.admin_member_list(p_search text, p_role text, p_status text, p_page integer, p_group text)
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
    and (p_group is null or (p_group = 'team') = coalesce(r.roles && array['admin', 'organizer', 'contributor'], false))
  order by p.created_at desc, p.id
  offset (greatest(1, least(p_page, 100000)) - 1) * 25 limit 26;
end;
$$;

-- Keep the four-argument caller's original ungrouped listing behavior.
create or replace function private.admin_member_list(p_search text, p_role text, p_status text, p_page integer)
returns table(id uuid, display_name text, city text, created_at timestamptz, roles text[], status text,
  deletion_requested_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from private.admin_member_list(p_search, p_role, p_status, p_page, null);
$$;

create function public.admin_member_list(p_search text, p_role text, p_status text, p_page integer, p_group text)
returns table(id uuid, display_name text, city text, created_at timestamptz, roles text[], status text,
  deletion_requested_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select * from private.admin_member_list(p_search, p_role, p_status, p_page, p_group);
$$;

revoke all on function private.admin_member_list(text, text, text, integer, text),
  public.admin_member_list(text, text, text, integer, text) from public, anon, authenticated, service_role;
grant execute on function private.admin_member_list(text, text, text, integer, text),
  public.admin_member_list(text, text, text, integer, text) to authenticated;
