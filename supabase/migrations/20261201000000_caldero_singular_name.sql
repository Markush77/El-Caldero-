-- Nombre en singular para armar el pedido de WhatsApp ("Milanesa de carne")
alter table public.catalog_items add column if not exists singular_name text not null default '';
update public.menu_dishes set day = 'Variante semanal' where day = 'Opción vegetariana';
