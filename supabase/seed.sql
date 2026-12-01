insert into public.menu_config (id, week_title, notice, show_macros, frozen_intro, desserts_intro)
values (
  1,
  'Menú Semana del 30 Nov al 4 Dic',
  'Pedidos abiertos hasta el sábado',
  true,
  'Qué tranquilidad saber que en casa te espera comida de verdad, rica y sana. Aquí te traemos variedad de opciones para congelar con el fin de salvar tus almuerzos. Llená tu freezer de bienestar. ¡Escribinos y armamos tu semana!',
  '¡Así es! En El Caldero también podés encontrar los mejores budines porque contamos con un breve repertorio de colaciones dulces saludables. Aquí podrás encontrar budines, galletitas y tarteletas con la posibilidad de que sean sin azúcar y sin harina de trigo. Cuidemos la llama, que no se apague nunca 🔥'
)
on conflict (id) do update set
  week_title = excluded.week_title, notice = excluded.notice, show_macros = excluded.show_macros,
  frozen_intro = excluded.frozen_intro, desserts_intro = excluded.desserts_intro;

insert into public.menu_dishes (day, sort_order, name, description, tags, kcal, protein, carbs, fats) values
('Lunes', 1, 'Milanesas de pescado', 'Con papas y boniatos al horno.', '{"Alto en Proteína"}', 520, 34, 52, 16),
('Martes', 2, 'Lasaña de pollo y verduras', 'Capas de pollo desmenuzado, espinaca, zapallito y salsa casera.', '{}', 580, 36, 55, 20),
('Miércoles', 3, 'Pan de carne', 'Con calabacín al horno.', '{"Apto Diabéticos","Sin Lactosa"}', 470, 32, 28, 22),
('Jueves', 4, 'Tortilla de papas con jamón y queso', 'Con ensalada de lechuga y zanahoria.', '{}', 540, 24, 46, 26),
('Viernes', 5, 'Croquetas de arroz', 'Con ensalada de remolacha, choclo y zanahoria.', '{}', 490, 14, 70, 15),
('Variante semanal', 6, 'Milanesas de zapallitos con arroz', 'Opción vegetariana disponible toda la semana.', '{"Vegetariano","Apto Hipertensos"}', 450, 13, 62, 14);

insert into public.catalog_items (section, sort_order, name, singular_name, size_note, price, flavors, veggie_price, veggie_flavors) values
('congelados', 1, 'Tartas', 'Tarta', '26 cm de diámetro', 880, '{"Pollo","Napolitana","Atún"}', 820, '{"Acelga y calabacín","Pascualina","Zapallitos","Puerro"}'),
('congelados', 2, 'Milanesas', 'Milanesa', '1 kg aprox. · 5 unidades', 850, '{"Carne","Pollo","Pescado","Jamón y queso"}', 700, '{"Zucchini","Berenjena","Zapallitos"}'),
('congelados', 3, 'Tortillas', 'Tortilla', '20 cm de diámetro', 270, '{"Zapallito","Zucchini","Acelga","Brócoli","Papa"}', null, '{}'),
('congelados', 4, 'Pan integral', 'Pan integral', '30 × 10 cm', 280, '{}', null, '{}'),
('postres', 1, 'Budines', 'Budín', '', null, '{"Zanahoria y nueces"}', null, '{}'),
('postres', 2, 'Galletitas', 'Galletitas', '', null, '{}', null, '{}'),
('postres', 3, 'Tarteletas', 'Tarteletas', '', null, '{}', null, '{}');
