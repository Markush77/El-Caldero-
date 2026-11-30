-- El Caldero: menú semanal (tablas, RLS, realtime)
create table if not exists public.caldero_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.caldero_admins enable row level security;
create policy "caldero_admins self read" on public.caldero_admins for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_caldero_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.caldero_admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_caldero_admin() from public, anon;
grant execute on function public.is_caldero_admin() to authenticated;

create table if not exists public.menu_config (
  id smallint primary key default 1 check (id = 1),
  week_title text not null default 'Menú de la Semana',
  notice text not null default '',
  show_macros boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.menu_dishes (
  id uuid primary key default gen_random_uuid(),
  day text not null,
  sort_order integer not null default 0,
  name text not null,
  description text not null default '',
  tags text[] not null default '{}',
  kcal integer,
  protein numeric(6,1),
  carbs numeric(6,1),
  fats numeric(6,1),
  created_at timestamptz not null default now()
);
create index if not exists menu_dishes_sort_idx on public.menu_dishes (sort_order);

alter table public.menu_config enable row level security;
alter table public.menu_dishes enable row level security;

create policy "menu_config public read" on public.menu_config for select to anon, authenticated using (true);
create policy "menu_config admin insert" on public.menu_config for insert to authenticated with check ((select public.is_caldero_admin()));
create policy "menu_config admin update" on public.menu_config for update to authenticated using ((select public.is_caldero_admin())) with check ((select public.is_caldero_admin()));

create policy "menu_dishes public read" on public.menu_dishes for select to anon, authenticated using (true);
create policy "menu_dishes admin insert" on public.menu_dishes for insert to authenticated with check ((select public.is_caldero_admin()));
create policy "menu_dishes admin update" on public.menu_dishes for update to authenticated using ((select public.is_caldero_admin())) with check ((select public.is_caldero_admin()));
create policy "menu_dishes admin delete" on public.menu_dishes for delete to authenticated using ((select public.is_caldero_admin()));

grant select on public.menu_config, public.menu_dishes to anon, authenticated;
grant insert, update on public.menu_config to authenticated;
grant insert, update, delete on public.menu_dishes to authenticated;

alter publication supabase_realtime add table public.menu_config, public.menu_dishes;
