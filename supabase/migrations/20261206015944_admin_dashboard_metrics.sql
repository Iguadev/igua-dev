create table private.public_page_views_daily (
  viewed_on date primary key,
  views bigint not null check (views > 0)
);
alter table private.public_page_views_daily enable row level security;
revoke all on private.public_page_views_daily from public, anon, authenticated, service_role;

create function private.record_public_page_view() returns void
language sql security definer set search_path = '' as $$
  insert into private.public_page_views_daily as daily (viewed_on, views)
  values ((current_timestamp at time zone 'America/Argentina/Buenos_Aires')::date, 1)
  on conflict (viewed_on) do update set views = daily.views + 1;
$$;

create function public.record_public_page_view() returns void
language sql security invoker set search_path = '' as $$
  select private.record_public_page_view();
$$;

create index if not exists profiles_created_at_idx on public.profiles (created_at);

create function private.admin_dashboard_metrics() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  local_now timestamp := current_timestamp at time zone 'America/Argentina/Buenos_Aires';
  month_start timestamp := date_trunc('month', local_now);
  previous_start timestamp := month_start - interval '1 month';
  previous_cutoff timestamp := least(month_start, previous_start + (local_now - month_start));
  first_month timestamp := month_start - interval '5 months';
  first_instant timestamptz := first_month at time zone 'America/Argentina/Buenos_Aires';
  this_month_start timestamptz := month_start at time zone 'America/Argentina/Buenos_Aires';
  is_admin boolean := private.is_admin();
  accounts jsonb;
  page_views jsonb;
  event_metrics jsonb;
begin
  if not private.is_staff() then
    raise exception 'FORBIDDEN';
  end if;

  if is_admin then
    select jsonb_build_object(
      'total', count(*),
      'current', count(*) filter (where created_at >= this_month_start and created_at <= current_timestamp),
      'previous', count(*) filter (
        where created_at >= (previous_start at time zone 'America/Argentina/Buenos_Aires')
          and created_at < (previous_cutoff at time zone 'America/Argentina/Buenos_Aires')
      ),
      'months', (
        select jsonb_agg(jsonb_build_object('month', months.month::date, 'count', coalesce(totals.count, 0)) order by months.month)
        from generate_series(first_month, month_start, interval '1 month') as months(month)
        left join (
          select date_trunc('month', created_at at time zone 'America/Argentina/Buenos_Aires') as month, count(*)
          from public.profiles
          where created_at >= first_instant and created_at <= current_timestamp
          group by 1
        ) as totals using (month)
      )
    ) into accounts
    from public.profiles;

    select jsonb_build_object(
      'firstRecordedOn', min(viewed_on),
      'current', coalesce(sum(views) filter (where viewed_on between month_start::date and local_now::date), 0)
    ) into page_views
    from private.public_page_views_daily;
  end if;

  with totals as (
    select e.id, e.title, e.starts_at, e.ends_at, e.status,
      count(*) filter (where r.status = 'confirmed') as confirmed,
      count(*) filter (where r.status = 'confirmed' and r.attended_at is not null) as attended
    from public.events e
    left join public.event_registrations r on r.event_id = e.id
    where e.status in ('published', 'completed')
    group by e.id
  ), recent as (
    select * from totals
    where starts_at between first_instant and current_timestamp
      and (status = 'completed' or ends_at <= current_timestamp)
  )
  select jsonb_build_object(
    'upcoming', (select count(*) from totals where status = 'published' and starts_at >= current_timestamp),
    'confirmed', (select coalesce(sum(confirmed), 0) from totals),
    'attended', (select coalesce(sum(attended), 0) from totals),
    'byConfirmed', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'count', confirmed) order by confirmed desc, starts_at desc, id)
      from (select * from recent where confirmed > 0 order by confirmed desc, starts_at desc, id limit 5) ranked
    ), '[]'::jsonb),
    'byAttendance', coalesce((
      select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'count', attended) order by attended desc, starts_at desc, id)
      from (select * from recent where attended > 0 order by attended desc, starts_at desc, id limit 5) ranked
    ), '[]'::jsonb)
  ) into event_metrics;

  return jsonb_build_object('accounts', accounts, 'pageViews', page_views, 'events', event_metrics);
end;
$$;

create function public.admin_dashboard_metrics() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select private.admin_dashboard_metrics();
$$;

revoke all on function private.record_public_page_view(), public.record_public_page_view()
  from public, anon, authenticated, service_role;
grant execute on function private.record_public_page_view(), public.record_public_page_view()
  to service_role;

revoke all on function private.admin_dashboard_metrics(), public.admin_dashboard_metrics()
  from public, anon, authenticated, service_role;
grant execute on function private.admin_dashboard_metrics(), public.admin_dashboard_metrics()
  to authenticated;
