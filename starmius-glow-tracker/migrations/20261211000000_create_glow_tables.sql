-- Starmius Glow Tracker schema. Every table: owner_id = auth.uid() (text),
-- RLS on, four owner-only policies, grants to `authenticated` only (anon gets nothing).

create table public.products (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  name       text not null check (length(trim(name)) between 1 and 120),
  brand      text check (length(brand) <= 120),
  category   text not null check (category in ('cleanser','moisturizer','serum','sunscreen','other')),
  notes      text check (length(notes) <= 1000),
  created_at timestamptz not null default now()
);
create index products_owner_idx on public.products (owner_id);

-- A product placed in the morning or evening routine.
create table public.routine_items (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  product_id bigint not null references public.products(id) on delete cascade,
  slot       text not null check (slot in ('morning','evening')),
  position   int  not null default 0,
  unique (product_id, slot)
);
create index routine_items_owner_idx on public.routine_items (owner_id);

-- One row per product per day: "I used this today".
create table public.usage_logs (
  id         bigint generated always as identity primary key,
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  product_id bigint not null references public.products(id) on delete cascade,
  used_on    date not null default current_date,
  created_at timestamptz not null default now(),
  unique (product_id, used_on)
);
create index usage_logs_owner_day_idx on public.usage_logs (owner_id, used_on desc);

do $$
declare t text;
begin
  foreach t in array array['products','routine_items','usage_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select auth.uid()) = owner_id)', t||'_select_own', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = owner_id)', t||'_insert_own', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id)', t||'_update_own', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = owner_id)', t||'_delete_own', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Stop a user attaching someone else's product id to their own routine/log rows.
create policy routine_items_own_product on public.routine_items as restrictive for insert to authenticated
  with check (exists (select 1 from public.products p where p.id = product_id and p.owner_id = (select auth.uid())));
create policy usage_logs_own_product on public.usage_logs as restrictive for insert to authenticated
  with check (exists (select 1 from public.products p where p.id = product_id and p.owner_id = (select auth.uid())));
