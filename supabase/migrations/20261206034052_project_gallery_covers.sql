create function private.owns_project_cover_path(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.account_is_active(auth.uid()) and exists (
    select 1 from public.projects p
    where p.owner_id = auth.uid()
      and p_path ~ ('^projects/' || p.id::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$')
  );
$$;

revoke all on function private.owns_project_cover_path(text) from public, anon, authenticated, service_role;
grant execute on function private.owns_project_cover_path(text) to authenticated;

create policy project_cover_owner_read on storage.objects for select to authenticated using (
  bucket_id = 'covers' and private.owns_project_cover_path(name)
);
create policy project_cover_owner_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'covers' and private.owns_project_cover_path(name)
);
create policy project_cover_owner_cleanup on storage.objects for delete to authenticated using (
  bucket_id = 'covers' and private.owns_project_cover_path(name)
  and not exists (select 1 from public.projects p where p.cover_path = name)
);

create function private.set_project_cover(p_project uuid, p_path text, p_previous text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  current_cover text;
begin
  select cover_path into current_cover from public.projects
  where id = p_project and owner_id = auth.uid() and private.account_is_active(auth.uid())
  for update;

  if not found then
    raise exception 'NOT_OWNER';
  end if;
  if current_cover is distinct from p_previous then
    raise exception 'STALE_COVER';
  end if;
  if p_path is not null and (
    not private.owns_project_cover_path(p_path) or split_part(p_path, '/', 2) <> p_project::text
    or not exists (select 1 from storage.objects where bucket_id = 'covers' and name = p_path)
  ) then
    raise exception 'INVALID_COVER';
  end if;
  if p_path is not distinct from current_cover then
    return;
  end if;

  perform private.enforce_member_limit('project');
  update public.projects set cover_path = p_path, status = 'pending', rejection_reason = null
  where id = p_project;
end;
$$;

create function public.set_project_cover(p_project uuid, p_path text, p_previous text) returns void
language sql security invoker set search_path = '' as $$
  select private.set_project_cover(p_project, p_path, p_previous);
$$;

revoke all on function private.set_project_cover(uuid, text, text),
  public.set_project_cover(uuid, text, text) from public, anon, authenticated, service_role;
grant execute on function private.set_project_cover(uuid, text, text),
  public.set_project_cover(uuid, text, text) to authenticated;
