# El Caldero — de magia y sabor

Landing + panel de administración para **@elcaldero_viandas** (viandas con aval nutricional, Uruguay).

- **Stack:** Next.js (App Router) · Tailwind CSS · Lucide · Supabase (Postgres + Auth + Realtime) · Netlify
- **Web pública:** `/` — el "Menú de la Semana" se lee de Supabase en el navegador y se actualiza en tiempo real.
- **Admin:** `/admin` — login con Supabase Auth; solo los usuarios en `public.caldero_admins` pueden escribir (RLS).

## Base de datos (Supabase)

| Tabla | Uso |
|---|---|
| `menu_config` | Fila única (`id = 1`): título de la semana, aviso, `show_macros` |
| `menu_dishes` | Platos: `day`, `sort_order`, `name`, `description`, `tags text[] default '{}'`, `kcal`, `protein`, `carbs`, `fats`, `image_url` |
| Storage `dish-photos` | Fotos de los platos (lectura pública, escritura solo admins). El admin las comprime a WebP ≤1400px antes de subirlas. |
| `catalog_items` | Congelados y postres (`section`): nombre, tamaño, precio unitario, sabores y opción vegetariana. No incluidos en los planes. |
| `caldero_admins` | `user_id` de las cuentas con permiso de edición |

RLS: `SELECT` público; `INSERT/UPDATE/DELETE` solo si `public.is_caldero_admin()` es verdadero.
El SQL completo está en `supabase/migrations/`.

### Agregar otra administradora
1. Crear el usuario en Supabase → Authentication → Users → *Add user* (marcar "Auto confirm").
2. Ejecutar en el SQL editor:
   ```sql
   insert into public.caldero_admins (user_id)
   select id from auth.users where email = 'nuevo@email.com';
   ```

## Desarrollo local

```bash
cp .env.example .env.local   # completar valores
npm install
npm run dev
```

## Variables de entorno

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clave pública; la seguridad la da RLS)

No se necesita `SUPABASE_SERVICE_ROLE_KEY`: toda escritura pasa por Supabase Auth + RLS.
