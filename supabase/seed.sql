insert into public.menu_config (id, week_title, notice, show_macros)
values (1, 'Menú Semana del 30 Nov al 4 Dic', 'Pedidos abiertos hasta el domingo 20:00 hs · Entregas de 10:00 a 13:00 hs', true)
on conflict (id) do update set week_title = excluded.week_title, notice = excluded.notice, show_macros = excluded.show_macros;

insert into public.menu_dishes (day, sort_order, name, description, tags, kcal, protein, carbs, fats) values
('Lunes', 1, 'Milanesas de pescado', 'Con papas y boniatos al horno.', '{"Alto en Proteína"}', 520, 34, 52, 16),
('Martes', 2, 'Lasaña de pollo y verduras', 'Capas de pollo desmenuzado, espinaca, zapallito y salsa casera.', '{}', 580, 36, 55, 20),
('Miércoles', 3, 'Pan de carne', 'Con calabacín al horno.', '{"Apto Celíacos","Apto Diabéticos","Sin Lactosa"}', 470, 32, 28, 22),
('Jueves', 4, 'Tortilla de papas con jamón y queso', 'Con ensalada de lechuga y zanahoria.', '{"Apto Celíacos"}', 540, 24, 46, 26),
('Viernes', 5, 'Croquetas de arroz', 'Con ensalada de remolacha, choclo y zanahoria.', '{}', 490, 14, 70, 15),
('Variante semanal', 6, 'Milanesas de zapallitos con arroz', 'Opción veggie disponible toda la semana.', '{"Veggie","Apto Hipertensos"}', 450, 13, 62, 14);
