-- Congelados y postres: productos con precio unitario (no incluidos en los planes semanales)
alter table public.menu_config add column if not exists frozen_intro text not null default '';
alter table public.menu_config add column if not exists desserts_intro text not null default '';

create table if not exists public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  section text not null check (section in ('congelados', 'postres')),
  sort_order integer not null default 0,
  name text not null,
  size_note text not null default '',
  description text not null default '',
  price integer,
  flavors text[] not null default '{}',
  veggie_price integer,
  veggie_flavors text[] not null default '{}',
  image_url text,
  created_at timestamptz not null default now()
);
create index if not exists catalog_items_section_sort_idx on public.catalog_items (section, sort_order);

alter table public.catalog_items enable row level security;
create policy "catalog_items public read" on public.catalog_items for select to anon, authenticated using (true);
create policy "catalog_items admin insert" on public.catalog_items for insert to authenticated with check ((select public.is_caldero_admin()));
create policy "catalog_items admin update" on public.catalog_items for update to authenticated using ((select public.is_caldero_admin())) with check ((select public.is_caldero_admin()));
create policy "catalog_items admin delete" on public.catalog_items for delete to authenticated using ((select public.is_caldero_admin()));
grant select on public.catalog_items to anon, authenticated;
grant insert, update, delete on public.catalog_items to authenticated;
alter publication supabase_realtime add table public.catalog_items;

-- Sin referencias a celíacos (riesgo de contaminación cruzada); "Veggie" pasa a "Vegetariano"
update public.menu_dishes set tags = array_replace(array_remove(tags, 'Apto Celíacos'), 'Veggie', 'Vegetariano');
update public.menu_dishes set day = 'Opción vegetariana' where day in ('Variante semanal', 'Opción Veggie');
