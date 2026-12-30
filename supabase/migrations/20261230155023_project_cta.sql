alter table public.projects
  add column cta_label text,
  add column cta_url text;

alter table public.projects
  add constraint projects_cta_pair check (
    (cta_label is null and cta_url is null)
    or (
      cta_label is not null
      and cta_url is not null
      and char_length(cta_label) between 2 and 40
      and char_length(cta_url) <= 500
      and cta_url ~ '^https?://'
    )
  );

create or replace function private.save_project(p_id uuid, p_data jsonb, p_technologies text[])
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  result uuid;
  new_cta_label text := nullif(btrim(p_data->>'cta_label'), '');
  new_cta_url text := nullif(btrim(p_data->>'cta_url'), '');
begin
  perform private.enforce_member_limit('write');
  if auth.uid() is null or not exists (
    select 1 from public.profiles where id = auth.uid() and onboarded
  ) then
    raise exception 'ONBOARDING_REQUIRED';
  end if;
  if cardinality(p_technologies) > 15 then
    raise exception 'TOO_MANY_TECHNOLOGIES';
  end if;
  if (new_cta_label is null) <> (new_cta_url is null)
    or (
      new_cta_label is not null
      and (
        char_length(new_cta_label) not between 2 and 40
        or char_length(new_cta_url) > 500
        or new_cta_url !~ '^https?://'
      )
    )
  then
    raise exception 'INVALID_CTA';
  end if;

  if p_id is null then
    insert into public.projects (
      owner_id, slug, title, description, github_url, demo_url, cta_label, cta_url, visibility, status
    ) values (
      auth.uid(),
      p_data->>'slug',
      p_data->>'title',
      p_data->>'description',
      nullif(p_data->>'github_url', ''),
      nullif(p_data->>'demo_url', ''),
      new_cta_label,
      new_cta_url,
      p_data->>'visibility',
      'pending'
    ) returning id into result;
  else
    update public.projects
    set
      title = p_data->>'title',
      description = p_data->>'description',
      github_url = nullif(p_data->>'github_url', ''),
      demo_url = nullif(p_data->>'demo_url', ''),
      cta_label = new_cta_label,
      cta_url = new_cta_url,
      visibility = p_data->>'visibility',
      status = 'pending'
    where id = p_id and owner_id = auth.uid()
    returning id into result;
    if result is null then
      raise exception 'NOT_OWNER';
    end if;
  end if;

  delete from public.project_technologies where project_id = result;
  insert into public.project_technologies (project_id, name)
  select result, unnest(p_technologies)
  on conflict do nothing;
  return result;
end;
$$;
