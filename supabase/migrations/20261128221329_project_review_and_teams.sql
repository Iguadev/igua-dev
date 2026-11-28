alter table public.projects add column rejection_reason text
  check (rejection_reason is null or (status = 'rejected' and char_length(rejection_reason) between 1 and 1000));

-- An admin can only review the version they opened. Resubmissions clear prior feedback.
create function private.touch_project_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := greatest(clock_timestamp(), old.updated_at + interval '1 microsecond');
  if new.status <> 'rejected' then
    new.rejection_reason := null;
  end if;
  return new;
end;
$$;

revoke all on function private.touch_project_revision() from public, anon, authenticated;
drop trigger touch_updated on public.projects;
create trigger touch_updated before update on public.projects
for each row execute function private.touch_project_revision();

drop function public.moderate_project(uuid, text);
drop function private.moderate_project(uuid, text);

-- GitHub repository links can differ in casing, protocol, .git suffix and subpage.
create function private.github_repository(p_url text) returns text
language sql immutable set search_path = '' as $$
  select regexp_replace(
    substring(lower(p_url) from '^https?://(?:www\.)?github\.com/([a-z0-9-]+/[a-z0-9_.-]+)(?:[/?#]|$)'),
    '\.git$', ''
  )
$$;
revoke all on function private.github_repository(text) from public, anon, authenticated;

create index projects_published_github on public.projects (private.github_repository(github_url))
  where status = 'published' and visibility = 'public';

create index projects_review_queue on public.projects (status, updated_at desc, id);

create function private.moderate_project(
  p_id uuid, p_status text, p_revision timestamptz, p_reason text
) returns void language plpgsql security definer set search_path = '' as $$
declare
  submission public.projects;
  repository text;
  reason text := nullif(btrim(p_reason), '');
begin
  if not private.is_admin() or p_status is null or p_status not in ('published', 'rejected') then
    raise exception 'FORBIDDEN';
  end if;
  perform private.enforce_member_limit('project-review');
  if p_status = 'rejected' and (reason is null or char_length(reason) > 1000) then
    raise exception 'REASON_REQUIRED';
  end if;

  select * into submission from public.projects where id = p_id for update;
  if not found or submission.status <> 'pending' or submission.updated_at is distinct from p_revision then
    raise exception 'STALE_REVIEW';
  end if;

  if p_status = 'published' and submission.visibility = 'public' then
    repository := private.github_repository(submission.github_url);
    if repository is not null then
      perform pg_advisory_xact_lock(hashtextextended(repository, 931));
      if exists (
        select 1 from public.projects p
        where p.status = 'published' and p.visibility = 'public'
          and private.github_repository(p.github_url) = repository
      ) then
        raise exception 'REPOSITORY_PUBLISHED';
      end if;
    end if;
  end if;

  update public.projects
  set status = p_status, rejection_reason = case when p_status = 'rejected' then reason end
  where id = p_id;
end;
$$;

create function public.moderate_project(
  p_id uuid, p_status text, p_revision timestamptz, p_reason text
) returns void language sql security invoker set search_path = '' as $$
  select private.moderate_project(p_id, p_status, p_revision, p_reason)
$$;

-- Existing members stay in their teams. New members explicitly accept an invitation.
alter table public.project_members add column state text not null default 'accepted'
  check (state in ('invited', 'accepted'));

create function private.is_project_member(p_project uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.project_members
    where project_id = p_project and member_id = (select auth.uid()) and state = 'accepted'
  )
$$;
revoke all on function private.is_project_member(uuid) from public, anon, authenticated;
grant execute on function private.is_project_member(uuid) to authenticated;

drop policy projects_read on public.projects;
create policy projects_public_read on public.projects for select to anon, authenticated
  using (visibility = 'public' and status = 'published');
create policy projects_member_read on public.projects for select to authenticated
  using (owner_id = (select auth.uid()) or (select private.is_admin()) or private.is_project_member(id));

drop policy project_members_read on public.project_members;
create policy project_members_read on public.project_members for select to authenticated
  using (member_id = (select auth.uid()) or (select private.is_admin()));
-- The member directory displays accepted collaborations between public profiles and public projects.
create policy project_members_public_read on public.project_members for select to anon, authenticated
  using (
    state = 'accepted'
    and exists (
      select 1 from public.projects p
      where p.id = project_id and p.visibility = 'public' and p.status = 'published'
    )
    and exists (
      select 1 from public.profiles p where p.id = member_id and p.public_profile
    )
  );

create function private.manage_project_team(p_project uuid, p_member uuid, p_operation text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  owner uuid;
begin
  perform private.enforce_member_limit('project-team');
  select owner_id into owner from public.projects where id = p_project for update;
  if not found or p_member is null or p_member = owner then
    raise exception 'TEAM_FORBIDDEN';
  end if;

  if p_operation in ('invite', 'remove') then
    if actor <> owner and not private.is_admin() then
      raise exception 'TEAM_FORBIDDEN';
    end if;

    if p_operation = 'invite' then
      if not exists (select 1 from public.profiles where id = p_member and onboarded) then
        raise exception 'MEMBER_UNAVAILABLE';
      end if;

      insert into public.project_members (project_id, member_id, state)
      values (p_project, p_member, 'invited')
      on conflict (project_id, member_id) do nothing;
    else
      delete from public.project_members where project_id = p_project and member_id = p_member;
    end if;
  elsif actor = p_member and p_operation = 'accept' then
    update public.project_members set state = 'accepted'
    where project_id = p_project and member_id = actor;
    if not found then
      raise exception 'INVITATION_UNAVAILABLE';
    end if;
  elsif actor = p_member and p_operation in ('decline', 'leave') then
    delete from public.project_members where project_id = p_project and member_id = actor
      and state = case when p_operation = 'decline' then 'invited' else 'accepted' end;
  else
    raise exception 'TEAM_FORBIDDEN';
  end if;
end;
$$;

create function public.manage_project_team(p_project uuid, p_member uuid, p_operation text)
returns void language sql security invoker set search_path = '' as $$
  select private.manage_project_team(p_project, p_member, p_operation)
$$;

create function private.project_team(p_project uuid)
returns table (member_id uuid, display_name text, state text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.display_name, 'owner' from public.projects j
  join public.profiles p on p.id = j.owner_id
  where j.id = p_project
    and (j.owner_id = (select auth.uid()) or (select private.is_admin()) or private.is_project_member(j.id))
  union all
  select p.id, p.display_name, m.state from public.project_members m
  join public.projects j on j.id = m.project_id
  join public.profiles p on p.id = m.member_id
  where j.id = p_project and m.member_id <> j.owner_id
    and (
      j.owner_id = (select auth.uid()) or (select private.is_admin())
      or (m.state = 'accepted' and private.is_project_member(j.id))
    )
$$;

create function public.project_team(p_project uuid)
returns table (member_id uuid, display_name text, state text)
language sql stable security invoker set search_path = '' as $$
  select * from private.project_team(p_project)
$$;

-- Pending invitations expose only the title, even when the project is private.
create function private.project_invitations()
returns table (project_id uuid, title text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.title from public.project_members m
  join public.projects p on p.id = m.project_id
  where m.member_id = (select auth.uid()) and m.state = 'invited' and m.member_id <> p.owner_id
  order by p.title, p.id
$$;

create function public.project_invitations()
returns table (project_id uuid, title text)
language sql stable security invoker set search_path = '' as $$
  select * from private.project_invitations()
$$;

revoke all on function private.moderate_project(uuid, text, timestamptz, text),
  public.moderate_project(uuid, text, timestamptz, text),
  private.manage_project_team(uuid, uuid, text), public.manage_project_team(uuid, uuid, text),
  private.project_team(uuid), public.project_team(uuid),
  private.project_invitations(), public.project_invitations()
from public, anon, authenticated;

grant execute on function private.moderate_project(uuid, text, timestamptz, text),
  public.moderate_project(uuid, text, timestamptz, text),
  private.manage_project_team(uuid, uuid, text), public.manage_project_team(uuid, uuid, text),
  private.project_team(uuid), public.project_team(uuid),
  private.project_invitations(), public.project_invitations()
to authenticated;
