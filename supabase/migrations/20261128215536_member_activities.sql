-- Reuse member preferences' owner/admin read policy and RPC-only writes.
alter table public.member_preferences
  add column activities text[] not null default '{}'
    check (activities <@ array[
      'content_creation', 'teaching', 'mentoring', 'talks_workshops', 'community_organizing'
    ]::text[]),
  add column other_activity text not null default ''
    check (char_length(other_activity) <= 120 and other_activity = btrim(other_activity));

create or replace function private.save_profile(p_data jsonb, p_interests uuid[])
returns void language plpgsql security definer set search_path = '' as $$
declare
  member uuid := auth.uid();
  country_name text := btrim(p_data->>'country');
  selected_activities text[];
  other_activity_name text;
begin
  if member is null then raise exception 'AUTH_REQUIRED'; end if;
  perform private.enforce_member_limit('profile');
  if cardinality(p_interests) > 15 then raise exception 'TOO_MANY_INTERESTS'; end if;
  if char_length(p_data->>'display_name') < 2 or char_length(p_data->>'city') < 2 then
    raise exception 'INVALID_PROFILE';
  end if;
  -- Older clients may omit country during rollout. They must preserve saved values.
  if p_data ? 'country' and (
    jsonb_typeof(p_data->'country') <> 'string' or char_length(country_name) not between 2 and 100
  ) then raise exception 'INVALID_COUNTRY'; end if;

  -- Omitted fields preserve earlier responses, while empty values clear them.
  if p_data ? 'activities' then
    if jsonb_typeof(p_data->'activities') <> 'array' then
      raise exception 'INVALID_ACTIVITIES';
    end if;
    selected_activities := array(
      select distinct value
      from jsonb_array_elements_text(p_data->'activities') as activity(value)
      order by value
    );
  end if;
  if p_data ? 'other_activity' then
    if jsonb_typeof(p_data->'other_activity') <> 'string' then
      raise exception 'INVALID_OTHER_ACTIVITY';
    end if;
    other_activity_name := btrim(p_data->>'other_activity');
  end if;

  update public.profiles set
    display_name = p_data->>'display_name',
    city = p_data->>'city',
    experience = p_data->>'experience',
    bio = coalesce(p_data->>'bio', ''),
    github_url = nullif(p_data->>'github_url', ''),
    linkedin_url = nullif(p_data->>'linkedin_url', ''),
    website = nullif(p_data->>'website', ''),
    public_profile = coalesce((p_data->>'public_profile')::boolean, false),
    onboarded = true
  where id = member;
  update public.member_preferences set
    updates = coalesce((p_data->>'updates')::boolean, false),
    country = coalesce(country_name, country),
    activities = coalesce(selected_activities, activities),
    other_activity = coalesce(other_activity_name, other_activity)
  where member_id = member;
  delete from public.member_interests where member_id = member;
  insert into public.member_interests (member_id, interest_id)
  select member, unnest(p_interests) on conflict do nothing;
end $$;
