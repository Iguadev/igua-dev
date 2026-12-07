create function private.set_community_updates(p_updates boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if p_updates is null or not private.account_is_active(auth.uid()) or not exists (
    select 1 from public.profiles where id = auth.uid() and onboarded
  ) then
    raise exception 'NOT_ALLOWED';
  end if;

  perform private.enforce_member_limit('profile');
  update public.member_preferences
  set updates = p_updates
  where member_id = auth.uid() and (not p_updates or deletion_requested_at is null);

  if not found then
    raise exception 'NOT_ALLOWED';
  end if;
end;
$$;

create function public.set_community_updates(p_updates boolean) returns void
language sql security invoker set search_path = '' as $$
  select private.set_community_updates(p_updates);
$$;

revoke all on function private.set_community_updates(boolean),
  public.set_community_updates(boolean) from public, anon, authenticated, service_role;
grant execute on function private.set_community_updates(boolean),
  public.set_community_updates(boolean) to authenticated;
