-- Fotos de platos: columna + bucket público de lectura, escritura solo para admins del Caldero
alter table public.menu_dishes add column if not exists image_url text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dish-photos', 'dish-photos', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- SELECT es necesario para que el admin pueda borrar fotos viejas (la lectura pública va por la URL pública del bucket)
create policy "dish-photos admin select" on storage.objects for select to authenticated
  using (bucket_id = 'dish-photos' and (select public.is_caldero_admin()));
create policy "dish-photos admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'dish-photos' and (select public.is_caldero_admin()));
create policy "dish-photos admin update" on storage.objects for update to authenticated
  using (bucket_id = 'dish-photos' and (select public.is_caldero_admin()))
  with check (bucket_id = 'dish-photos' and (select public.is_caldero_admin()));
create policy "dish-photos admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'dish-photos' and (select public.is_caldero_admin()));
