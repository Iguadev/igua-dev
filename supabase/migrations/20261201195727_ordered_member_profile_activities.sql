-- NULL keeps preexisting selections available through their original columns.
alter table public.member_preferences
  add column activity_order jsonb
    check (activity_order is null or (
      jsonb_typeof(activity_order) = 'array' and jsonb_array_length(activity_order) <= 25
    ));

create or replace function private.save_profile(p_data jsonb, p_interests uuid[])
returns void language plpgsql security definer set search_path = '' as $$
declare
  member uuid := auth.uid();
  country_name text := btrim(p_data->>'country');
  selected_activities text[];
  other_activity_name text;
  ordered_activities jsonb;
  previous_order jsonb;
  previous_custom text;
  activity_item jsonb;
  activity_kind text;
  activity_value text;
  activity_title text;
  first_letter text;
  title_key text;
  seen_title_keys text[] := '{}';
begin
  if member is null then raise exception 'AUTH_REQUIRED'; end if;
  perform private.enforce_member_limit('profile');
  if cardinality(p_interests) > 15 then raise exception 'TOO_MANY_INTERESTS'; end if;
  if char_length(p_data->>'display_name') < 2 or char_length(p_data->>'city') < 2 then
    raise exception 'INVALID_PROFILE';
  end if;
  if p_data ? 'country' and (
    jsonb_typeof(p_data->'country') <> 'string' or char_length(country_name) not between 2 and 100
  ) then raise exception 'INVALID_COUNTRY'; end if;

  if p_data ? 'activity_order' then
    if jsonb_typeof(p_data->'activity_order') is distinct from 'array' then
      raise exception 'INVALID_ACTIVITY_ORDER';
    end if;
    if jsonb_array_length(p_data->'activity_order') > 25 then
      raise exception 'INVALID_ACTIVITY_ORDER';
    end if;

    select preferences.activity_order, preferences.other_activity into previous_order, previous_custom
    from public.member_preferences as preferences where preferences.member_id = member;

    ordered_activities := '[]'::jsonb;
    selected_activities := '{}';
    for activity_item in select value from jsonb_array_elements(p_data->'activity_order') loop
      if jsonb_typeof(activity_item) is distinct from 'object'
        or jsonb_typeof(activity_item->'kind') is distinct from 'string'
        or jsonb_typeof(activity_item->'value') is distinct from 'string' then
        raise exception 'INVALID_ACTIVITY_ORDER';
      end if;

      activity_kind := activity_item->>'kind';
      activity_value := activity_item->>'value';
      if activity_kind = 'preset' then
        activity_title := case activity_value
          when 'content_creation' then 'Creación de contenido'
          when 'teaching' then 'Docencia'
          when 'mentoring' then 'Mentoría'
          when 'talks_workshops' then 'Charlas y talleres'
          when 'community_organizing' then 'Organización de comunidades'
        end;
        if activity_title is null then raise exception 'INVALID_ACTIVITY_ORDER'; end if;
        selected_activities := array_append(selected_activities, activity_value);
      elsif activity_kind = 'custom' then
        activity_title := btrim(regexp_replace(normalize(activity_value, NFC),
          U&'[ \00a0\1680\2000-\200a\202f\205f\3000]+', ' ', 'g'));
        if activity_title collate pg_catalog."und-x-icu" ~ U&'^([[:alpha:]][\0300-\036f]*)+( ([[:alpha:]][\0300-\036f]*)+)*$' then
          first_letter := upper(left(activity_title, 1) collate pg_catalog."und-x-icu");
          activity_value := normalize(
            left(first_letter, 1) || lower((substr(first_letter, 2) || substr(activity_title, 2)) collate pg_catalog."und-x-icu"),
            NFC
          );
          activity_title := activity_value;
        -- The previous free-text field accepted punctuation and digits. Preserve those exact titles.
        elsif activity_value = '' or not coalesce(
          activity_value = previous_custom or previous_order @> jsonb_build_array(
            jsonb_build_object('kind', 'custom', 'value', activity_value)
          ), false
        ) then
          raise exception 'INVALID_ACTIVITY_ORDER';
        end if;
        if char_length(activity_value) > 120 then raise exception 'INVALID_ACTIVITY_ORDER'; end if;
        other_activity_name := coalesce(other_activity_name, activity_value);
      else
        raise exception 'INVALID_ACTIVITY_ORDER';
      end if;

      title_key := lower(activity_title collate pg_catalog."und-x-icu");
      if title_key = any(seen_title_keys) then raise exception 'INVALID_ACTIVITY_ORDER'; end if;
      seen_title_keys := array_append(seen_title_keys, title_key);
      ordered_activities := ordered_activities || jsonb_build_array(
        jsonb_build_object('kind', activity_kind, 'value', activity_value)
      );
    end loop;
    -- Maintain the old projection for older readers. The new JSON array is the only ordering source.
    selected_activities := array(select value from unnest(selected_activities) as item(value) order by value);
    other_activity_name := coalesce(other_activity_name, '');
  else
    if p_data ? 'activities' then
      if jsonb_typeof(p_data->'activities') <> 'array' then raise exception 'INVALID_ACTIVITIES'; end if;
      selected_activities := array(
        select distinct value from jsonb_array_elements_text(p_data->'activities') as activity(value)
        order by value
      );
    end if;
    if p_data ? 'other_activity' then
      if jsonb_typeof(p_data->'other_activity') <> 'string' then raise exception 'INVALID_OTHER_ACTIVITY'; end if;
      other_activity_name := btrim(p_data->>'other_activity');
    end if;
  end if;

  if p_data ? 'public_profile' and coalesce((p_data->>'public_profile')::boolean, false) then
    perform 1 from public.profiles where id = member for update;
    if exists (select 1 from public.member_preferences where member_id = member and deletion_requested_at is not null) then
      raise exception 'PROFILE_DELETION_REQUESTED';
    end if;
  end if;

  update public.profiles set
    display_name = p_data->>'display_name',
    city = p_data->>'city',
    experience = p_data->>'experience',
    bio = coalesce(p_data->>'bio', ''),
    github_url = nullif(p_data->>'github_url', ''),
    linkedin_url = nullif(p_data->>'linkedin_url', ''),
    website = nullif(p_data->>'website', ''),
    public_profile = case when p_data ? 'public_profile'
      then coalesce((p_data->>'public_profile')::boolean, false) else public_profile end,
    onboarded = true
  where id = member;
  update public.member_preferences set
    updates = coalesce((p_data->>'updates')::boolean, false),
    country = coalesce(country_name, country),
    activities = coalesce(selected_activities, activities),
    other_activity = coalesce(other_activity_name, other_activity),
    activity_order = case
      when ordered_activities is not null then ordered_activities
      when coalesce(selected_activities, activities) is distinct from activities
        or coalesce(other_activity_name, other_activity) is distinct from other_activity then null
      else activity_order
    end
  where member_id = member;
  delete from public.member_interests where member_id = member;
  insert into public.member_interests (member_id, interest_id)
  select member, unnest(p_interests) on conflict do nothing;
end $$;

-- This overload fails clearly on an older database instead of silently discarding the chosen order.
create function public.save_profile(p_data jsonb, p_interests uuid[], p_activity_order jsonb)
returns void language sql security invoker set search_path = '' as $$
  select private.save_profile(p_data || jsonb_build_object('activity_order', p_activity_order), p_interests);
$$;

revoke all on function public.save_profile(jsonb, uuid[], jsonb) from public, anon, authenticated;
grant execute on function public.save_profile(jsonb, uuid[], jsonb) to authenticated;

create function private.set_profile_visibility(p_public_profile boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  member uuid := auth.uid();
begin
  if member is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_public_profile is null then raise exception 'INVALID_PROFILE_VISIBILITY'; end if;
  perform private.enforce_member_limit('profile');
  perform 1 from public.profiles where id = member and onboarded for update;
  if not found then raise exception 'ONBOARDING_REQUIRED'; end if;
  if p_public_profile and exists (
    select 1 from public.member_preferences where member_id = member and deletion_requested_at is not null
  ) then raise exception 'PROFILE_DELETION_REQUESTED'; end if;
  update public.profiles set public_profile = p_public_profile where id = member;
end $$;

create function public.set_profile_visibility(p_public_profile boolean)
returns void language sql security invoker set search_path = '' as $$
  select private.set_profile_visibility(p_public_profile);
$$;

revoke all on function private.set_profile_visibility(boolean), public.set_profile_visibility(boolean)
  from public, anon, authenticated;
grant execute on function private.set_profile_visibility(boolean), public.set_profile_visibility(boolean)
  to authenticated;

create or replace function private.request_deletion()
returns void language plpgsql security definer set search_path = '' as $$
declare
  member uuid := auth.uid();
begin
  if member is null then raise exception 'AUTH_REQUIRED'; end if;
  -- Use the same lock order as profile saves, so making the profile private wins any race.
  update public.profiles set public_profile = false where id = member;
  update public.member_preferences set deletion_requested_at = now() where member_id = member;
end $$;
