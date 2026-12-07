begin;

create table if not exists public.splits (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  total_cents integer not null check (total_cents between 0 and 999999999),
  people integer not null check (people between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists splits_user_history_idx
  on public.splits (user_id, created_at desc, id desc);

alter table public.splits enable row level security;

revoke all on public.splits from public, anon, authenticated;
grant select on public.splits to authenticated;
grant insert (user_id, total_cents, people) on public.splits to authenticated;

drop policy if exists "Read own splits" on public.splits;
create policy "Read own splits" on public.splits
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Save own splits" on public.splits;
create policy "Save own splits" on public.splits
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

commit;
