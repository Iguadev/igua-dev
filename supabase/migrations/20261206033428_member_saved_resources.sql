create table public.member_saved_resources (
  member_id uuid not null references public.profiles(id) on delete cascade,
  resource_id text not null references public.resources(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (member_id, resource_id)
);

create index member_saved_resources_resource on public.member_saved_resources (resource_id);

alter table public.member_saved_resources enable row level security;
revoke all on public.member_saved_resources from public, anon, authenticated, service_role;
grant select, delete on public.member_saved_resources to authenticated;
grant insert (member_id, resource_id) on public.member_saved_resources to authenticated;

create policy member_saved_resources_owner on public.member_saved_resources
for all to authenticated
using (member_id = (select auth.uid()) and (select private.account_session_active()))
with check (member_id = (select auth.uid()) and (select private.account_session_active()));
