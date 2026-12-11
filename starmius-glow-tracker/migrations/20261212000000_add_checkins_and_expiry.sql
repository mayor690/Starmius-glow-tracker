-- Adds (1) product expiry dates and (2) a daily skin check-in journal.
-- Purely additive: existing tables, policies and data are untouched.
-- Same security model as the first migration: owner_id = auth.uid(), RLS on,
-- owner-only policies, grants to `authenticated` only.

alter table public.products
  add column if not exists expires_on date;

-- One skin check-in per user per day: a 1-5 score, optional tags and a short note.
create table public.skin_checkins (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  checked_on date not null default current_date,
  score      int  not null check (score between 1 and 5),
  tags       text[] not null default '{}' check (cardinality(tags) <= 12),
  note       text check (length(note) <= 500),
  created_at timestamptz not null default now(),
  unique (owner_id, checked_on)
);
create index skin_checkins_owner_day_idx on public.skin_checkins (owner_id, checked_on desc);

alter table public.skin_checkins enable row level security;
create policy skin_checkins_select_own on public.skin_checkins for select to authenticated using ((select auth.uid()) = owner_id);
create policy skin_checkins_insert_own on public.skin_checkins for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy skin_checkins_update_own on public.skin_checkins for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy skin_checkins_delete_own on public.skin_checkins for delete to authenticated using ((select auth.uid()) = owner_id);
grant select, insert, update, delete on public.skin_checkins to authenticated;
