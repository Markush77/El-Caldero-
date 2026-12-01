"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Loader2,
  LogOut,
  Plus,
  Save,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Camera,
  ImagePlus,
  X,
  Leaf,
  UtensilsCrossed,
  Snowflake,
  Cookie,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import {
  DAYS,
  DISH_TAGS,
  LOGO_SRC,
  PHOTO_BUCKET,
  photoPathFromUrl,
  type CatalogItem,
  type CatalogSection,
  type Dish,
  type MenuConfig,
} from "@/lib/menu";
import { compressImage } from "@/lib/image";
import { useNetlifyBadgeOffset } from "@/lib/useNetlifyBadge";

type Toast = { kind: "ok" | "error"; text: string } | null;
type MacroKey = "kcal" | "protein" | "carbs" | "fats";
type Tab = "menu" | CatalogSection;

const emptyDish = (day: string, sort: number): Dish => ({
  id: crypto.randomUUID(),
  day,
  sort_order: sort,
  name: "",
  description: "",
  tags: [],
  kcal: null,
  protein: null,
  carbs: null,
  fats: null,
  image_url: null,
});

const emptyItem = (section: CatalogSection, sort: number): CatalogItem => ({
  id: crypto.randomUUID(),
  section,
  sort_order: sort,
  name: "",
  singular_name: "",
  size_note: "",
  description: "",
  price: null,
  flavors: [],
  veggie_price: null,
  veggie_flavors: [],
  image_url: null,
});

const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink/35 outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/25";
const labelCls = "text-xs font-semibold uppercase tracking-wider text-ink/50";

const toNum = (raw: string) => (raw === "" ? null : Number(raw));

/* ---------- Piezas reutilizables ---------- */

function PhotoField({
  ownerId,
  url,
  alt,
  onChange,
  onError,
  label = "Agregar foto (opcional)",
}: {
  ownerId: string;
  url: string | null;
  alt: string;
  onChange: (url: string | null) => void;
  onError: (msg: string) => void;
  label?: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onError("El archivo tiene que ser una imagen.");
      return;
    }
    setUploading(true);
    try {
      const blob = await compressImage(file);
      const ext = blob.type === "image/webp" ? "webp" : "jpg";
      const path = `${ownerId}/${Date.now()}.${ext}`;
      const sb = getSupabase();
      const { error } = await sb.storage.from(PHOTO_BUCKET).upload(path, blob, {
        contentType: blob.type,
        cacheControl: "31536000",
        upsert: false,
      });
      if (error) throw error;
      onChange(sb.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl);
    } catch (e) {
      console.error(e);
      onError("No se pudo subir la foto. Probá de nuevo.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} aria-label="Foto" />
      {url ? (
        <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-xl bg-bone sm:aspect-[16/9]">
          <Image src={url} alt={alt || "Foto"} fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white">
              <Loader2 className="h-7 w-7 animate-spin" />
            </div>
          )}
          <div className="absolute bottom-2 right-2 flex gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow hover:bg-white"
            >
              <Camera className="h-3.5 w-3.5" /> Cambiar
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-red-600 shadow hover:bg-white"
            >
              <X className="h-3.5 w-3.5" /> Quitar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/15 py-5 text-sm font-semibold text-ink/55 transition hover:border-ember/60 hover:bg-ember/5 hover:text-ember disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          {uploading ? "Subiendo foto…" : label}
        </button>
      )}
    </>
  );
}

function ChipsInput({
  values,
  onChange,
  placeholder,
  veggie,
}: {
  values: string[];
  onChange: (v: string[]) => void;
  placeholder: string;
  veggie?: boolean;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const parts = draft
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && !values.includes(s));
    if (parts.length) onChange([...values, ...parts]);
    setDraft("");
  };
  return (
    <div className="mt-2">
      {values.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5">
          {values.map((v) => (
            <li
              key={v}
              className={`inline-flex items-center gap-1 rounded-full py-1 pl-3 pr-1 text-[13px] font-medium ${
                veggie ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200" : "bg-bone text-ink ring-1 ring-ink/10"
              }`}
            >
              {v}
              <button
                type="button"
                onClick={() => onChange(values.filter((x) => x !== v))}
                className="rounded-full p-1 text-ink/50 hover:bg-black/5 hover:text-red-600"
                aria-label={`Quitar ${v}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className={`${inputCls} flex-1`}
        />
        <button type="button" onClick={add} className="shrink-0 rounded-xl bg-ink/5 px-4 text-sm font-semibold text-ink hover:bg-ink/10">
          Agregar
        </button>
      </div>
    </div>
  );
}

function RowActions({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <>
      <button type="button" onClick={() => onMove(-1)} disabled={index === 0} className="rounded-lg p-2.5 text-ink/60 hover:bg-ink/5 disabled:opacity-25" aria-label="Subir">
        <ArrowUp className="h-4 w-4" />
      </button>
      <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} className="rounded-lg p-2.5 text-ink/60 hover:bg-ink/5 disabled:opacity-25" aria-label="Bajar">
        <ArrowDown className="h-4 w-4" />
      </button>
      <button type="button" onClick={onRemove} className="rounded-lg p-2.5 text-red-600 hover:bg-red-50" aria-label="Eliminar">
        <Trash2 className="h-4 w-4" />
      </button>
    </>
  );
}

/* ---------- Login ---------- */

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
    if (error) setError("Email o contraseña incorrectos.");
    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-3xl bg-cream p-7 text-ink shadow-2xl shadow-black/40">
        <div className="flex flex-col items-center text-center">
          <Image src={LOGO_SRC} alt="" width={80} height={84} className="h-20 w-auto" priority />
          <h1 className="mt-4 font-display text-2xl font-bold">Panel El Caldero</h1>
          <p className="mt-1 text-sm text-ink/60">Ingresá para editar el menú</p>
        </div>
        <label className="mt-7 block text-sm font-semibold">
          Email
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputCls} mt-1.5`} />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          Contraseña
          <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputCls} mt-1.5`} />
        </label>
        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ember py-3 font-semibold text-white transition hover:bg-flame disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />} Ingresar
        </button>
        <Link href="/" className="mt-5 block text-center text-sm text-ink/50 hover:text-ember">
          ← Volver a la web
        </Link>
      </form>
    </main>
  );
}

/* ---------- Editores ---------- */

function DishEditor({
  dish,
  index,
  total,
  onChange,
  onRemove,
  onMove,
  onPhoto,
  onError,
}: {
  dish: Dish;
  index: number;
  total: number;
  onChange: (d: Dish) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  onPhoto: (url: string | null) => void;
  onError: (msg: string) => void;
}) {
  const set = <K extends keyof Dish>(k: K, v: Dish[K]) => onChange({ ...dish, [k]: v });
  const toggleTag = (t: string) => set("tags", dish.tags.includes(t) ? dish.tags.filter((x) => x !== t) : [...dish.tags, t]);
  const dayOptions = DAYS.includes(dish.day as (typeof DAYS)[number]) ? DAYS : [dish.day, ...DAYS];

  return (
    <div className="rounded-2xl bg-cream p-4 text-ink shadow-lg shadow-black/20 sm:p-5">
      <div className="flex items-center gap-2">
        <select value={dish.day} onChange={(e) => set("day", e.target.value)} className={`${inputCls} flex-1 font-semibold text-ember`} aria-label="Día o categoría">
          {dayOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <RowActions index={index} total={total} onMove={onMove} onRemove={onRemove} />
      </div>

      <PhotoField ownerId={dish.id} url={dish.image_url} alt={dish.name} onChange={onPhoto} onError={onError} label="Agregar foto del plato (opcional)" />

      <input value={dish.name} onChange={(e) => set("name", e.target.value)} placeholder="Nombre del plato" className={`${inputCls} mt-3 font-semibold`} aria-label="Nombre del plato" />
      <textarea
        value={dish.description}
        onChange={(e) => set("description", e.target.value)}
        placeholder="Descripción / guarnición"
        rows={2}
        className={`${inputCls} mt-2 resize-y`}
        aria-label="Descripción"
      />

      <p className={`mt-4 ${labelCls}`}>Etiquetas (opcional)</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {DISH_TAGS.map((t) => {
          const on = dish.tags.includes(t);
          return (
            <button
              key={t}
              type="button"
              onClick={() => toggleTag(t)}
              aria-pressed={on}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                on ? "bg-ember text-white shadow" : "bg-ink/5 text-ink/60 ring-1 ring-inset ring-ink/10 hover:bg-ink/10"
              }`}
            >
              {on ? "✓ " : ""}
              {t}
            </button>
          );
        })}
      </div>

      <p className={`mt-4 ${labelCls}`}>Macros (opcional)</p>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {(
          [
            ["kcal", "Kcal"],
            ["protein", "Prot (g)"],
            ["carbs", "Carb (g)"],
            ["fats", "Grasa (g)"],
          ] as [MacroKey, string][]
        ).map(([k, label]) => (
          <label key={k} className="text-[11px] font-medium text-ink/60">
            {label}
            <input
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              value={dish[k] ?? ""}
              onChange={(e) => set(k, toNum(e.target.value))}
              className={`${inputCls} mt-1 px-2 py-2 text-center`}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

function CatalogEditor({
  item,
  index,
  total,
  onChange,
  onRemove,
  onMove,
  onPhoto,
  onError,
}: {
  item: CatalogItem;
  index: number;
  total: number;
  onChange: (d: CatalogItem) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  onPhoto: (url: string | null) => void;
  onError: (msg: string) => void;
}) {
  const set = <K extends keyof CatalogItem>(k: K, v: CatalogItem[K]) => onChange({ ...item, [k]: v });
  const frozen = item.section === "congelados";

  return (
    <div className="rounded-2xl bg-cream p-4 text-ink shadow-lg shadow-black/20 sm:p-5">
      <div className="flex items-center gap-2">
        <input
          value={item.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder={frozen ? "Producto (ej. Tartas)" : "Producto (ej. Budines)"}
          className={`${inputCls} flex-1 font-semibold`}
          aria-label="Nombre del producto"
        />
        <RowActions index={index} total={total} onMove={onMove} onRemove={onRemove} />
      </div>

      <label className="mt-2 block">
        <input
          value={item.singular_name ?? ""}
          onChange={(e) => set("singular_name", e.target.value)}
          placeholder={frozen ? "En singular para el pedido (ej. Milanesa)" : "En singular para el pedido (ej. Budín)"}
          className={inputCls}
          aria-label="Nombre en singular"
        />
        <span className="mt-1 block text-xs text-ink/50">
          El pedido de WhatsApp dice “{(item.singular_name || item.name || "Producto").trim()}
          {item.flavors[0] ? ` de ${item.flavors[0].charAt(0).toLocaleLowerCase("es")}${item.flavors[0].slice(1)}` : ""}”.
        </span>
      </label>

      <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_140px]">
        <input
          value={item.size_note}
          onChange={(e) => set("size_note", e.target.value)}
          placeholder={frozen ? "Tamaño (ej. 26 cm de diámetro)" : "Tamaño / porción (opcional)"}
          className={inputCls}
          aria-label="Tamaño"
        />
        <label className="relative block">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40">$</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={item.price ?? ""}
            onChange={(e) => set("price", toNum(e.target.value))}
            placeholder="Precio"
            className={`${inputCls} pl-7`}
            aria-label="Precio por unidad"
          />
        </label>
      </div>
      {item.price === null && <p className="mt-1 text-xs text-ink/50">Sin precio: en la web dice “Consultá gusto y precio por WhatsApp”.</p>}

      <PhotoField ownerId={item.id} url={item.image_url} alt={item.name} onChange={onPhoto} onError={onError} />

      <textarea
        value={item.description}
        onChange={(e) => set("description", e.target.value)}
        placeholder="Descripción breve (opcional)"
        rows={2}
        className={`${inputCls} mt-3 resize-y`}
        aria-label="Descripción"
      />

      <p className={`mt-4 ${labelCls}`}>Sabores / variedades</p>
      <ChipsInput values={item.flavors} onChange={(v) => set("flavors", v)} placeholder="Ej. Pollo (Enter para agregar)" />

      {frozen && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <Leaf className="h-4 w-4" /> Opción vegetariana (opcional)
          </p>
          <label className="relative mt-2 block sm:w-40">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40">$</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={item.veggie_price ?? ""}
              onChange={(e) => set("veggie_price", toNum(e.target.value))}
              placeholder="Precio"
              className={`${inputCls} pl-7`}
              aria-label="Precio opción vegetariana"
            />
          </label>
          <ChipsInput values={item.veggie_flavors} onChange={(v) => set("veggie_flavors", v)} placeholder="Ej. Pascualina" veggie />
        </div>
      )}
    </div>
  );
}

/* ---------- Dashboard ---------- */

const TABS: { id: Tab; label: string; icon: typeof Snowflake }[] = [
  { id: "menu", label: "Menú semanal", icon: UtensilsCrossed },
  { id: "congelados", label: "Congelados", icon: Snowflake },
  { id: "postres", label: "Postres", icon: Cookie },
];

function move<T>(arr: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function Dashboard({ session }: { session: Session }) {
  const sb = getSupabase();
  const [tab, setTab] = useState<Tab>("menu");
  const [config, setConfig] = useState<MenuConfig>({
    id: 1,
    week_title: "",
    notice: "",
    show_macros: false,
    frozen_intro: "",
    desserts_intro: "",
  });
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [savedDishIds, setSavedDishIds] = useState<string[]>([]);
  const [savedItemIds, setSavedItemIds] = useState<string[]>([]);
  // Fotos guardadas en la base (las que se ven en la web). Se borran del Storage solo después de guardar.
  const [savedPhotos, setSavedPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const badge = useNetlifyBadgeOffset();

  const showToast = useCallback((t: Toast) => {
    setToast(t);
    setTimeout(() => setToast(null), 3500);
  }, []);
  const onError = useCallback((msg: string) => showToast({ kind: "error", text: msg }), [showToast]);

  useEffect(() => {
    (async () => {
      const [adm, c, d, cat] = await Promise.all([
        sb.rpc("is_caldero_admin"),
        sb.from("menu_config").select("*").eq("id", 1).maybeSingle(),
        sb.from("menu_dishes").select("*").order("sort_order").order("created_at"),
        sb.from("catalog_items").select("*").order("sort_order").order("created_at"),
      ]);
      setIsAdmin(adm.data === true);
      if (c.data) setConfig(c.data as MenuConfig);
      const list = ((d.data ?? []) as Dish[]).map((x) => ({ ...x, tags: x.tags ?? [] }));
      const items = (cat.data ?? []) as CatalogItem[];
      setDishes(list);
      setCatalog(items);
      setSavedDishIds(list.map((x) => x.id));
      setSavedItemIds(items.map((x) => x.id));
      setSavedPhotos([...list, ...items].flatMap((x) => (x.image_url ? [x.image_url] : [])));
      setLoading(false);
    })();
  }, [sb]);

  const removePhotoFiles = useCallback(
    async (urls: (string | null)[]) => {
      const paths = urls.map(photoPathFromUrl).filter((p): p is string => !!p);
      if (paths.length) await sb.storage.from(PHOTO_BUCKET).remove(paths);
    },
    [sb]
  );
  /** Una foto subida en esta sesión y todavía no publicada se puede borrar ya al reemplazarla. */
  const discardUnsavedPhoto = (prev: string | null, next: string | null) => {
    if (prev && prev !== next && !savedPhotos.includes(prev)) removePhotoFiles([prev]);
  };

  // Platos
  const updateDish = (i: number, d: Dish) => setDishes((arr) => arr.map((x, j) => (j === i ? d : x)));
  const setDishPhoto = (i: number, url: string | null) => {
    discardUnsavedPhoto(dishes[i]?.image_url ?? null, url);
    setDishes((arr) => arr.map((x, j) => (j === i ? { ...x, image_url: url } : x)));
  };
  const removeDish = (i: number) => {
    const d = dishes[i];
    if (d.name && !confirm(`¿Eliminar "${d.name}"?`)) return;
    setDishes((arr) => arr.filter((_, j) => j !== i));
  };
  const addDish = (day: string) => setDishes((arr) => [...arr, emptyDish(day, arr.length + 1)]);

  // Catálogo (congelados / postres). Se edita por sección pero se guarda todo junto.
  const sectionItems = (s: CatalogSection) => catalog.filter((x) => x.section === s);
  const replaceSection = (s: CatalogSection, items: CatalogItem[]) =>
    setCatalog((arr) => [...arr.filter((x) => x.section !== s), ...items]);
  const updateItem = (s: CatalogSection, i: number, it: CatalogItem) =>
    replaceSection(s, sectionItems(s).map((x, j) => (j === i ? it : x)));
  const setItemPhoto = (s: CatalogSection, i: number, url: string | null) => {
    const items = sectionItems(s);
    discardUnsavedPhoto(items[i]?.image_url ?? null, url);
    replaceSection(s, items.map((x, j) => (j === i ? { ...x, image_url: url } : x)));
  };
  const removeItem = (s: CatalogSection, i: number) => {
    const items = sectionItems(s);
    if (items[i].name && !confirm(`¿Eliminar "${items[i].name}"?`)) return;
    replaceSection(s, items.filter((_, j) => j !== i));
  };

  async function save() {
    const badDish = dishes.findIndex((d) => !d.name.trim());
    if (badDish !== -1) {
      setTab("menu");
      showToast({ kind: "error", text: `El plato #${badDish + 1} (${dishes[badDish].day}) no tiene nombre.` });
      return;
    }
    const badItem = catalog.find((x) => !x.name.trim());
    if (badItem) {
      setTab(badItem.section);
      showToast({ kind: "error", text: `Hay un producto de ${badItem.section} sin nombre.` });
      return;
    }
    setSaving(true);
    try {
      const cfg = await sb.from("menu_config").upsert({
        id: 1,
        week_title: config.week_title.trim(),
        notice: config.notice.trim(),
        show_macros: config.show_macros,
        frozen_intro: config.frozen_intro.trim(),
        desserts_intro: config.desserts_intro.trim(),
        updated_at: new Date().toISOString(),
      });
      if (cfg.error) throw cfg.error;

      // Platos
      const dishIds = dishes.map((d) => d.id);
      const goneDishes = savedDishIds.filter((id) => !dishIds.includes(id));
      if (goneDishes.length) {
        const r = await sb.from("menu_dishes").delete().in("id", goneDishes);
        if (r.error) throw r.error;
      }
      if (dishes.length) {
        const r = await sb.from("menu_dishes").upsert(
          dishes.map((d, i) => ({
            id: d.id,
            day: d.day,
            sort_order: i + 1,
            name: d.name.trim(),
            description: d.description.trim(),
            tags: d.tags,
            kcal: d.kcal,
            protein: d.protein,
            carbs: d.carbs,
            fats: d.fats,
            image_url: d.image_url,
          }))
        );
        if (r.error) throw r.error;
      }

      // Catálogo
      const itemIds = catalog.map((x) => x.id);
      const goneItems = savedItemIds.filter((id) => !itemIds.includes(id));
      if (goneItems.length) {
        const r = await sb.from("catalog_items").delete().in("id", goneItems);
        if (r.error) throw r.error;
      }
      const rows = (["congelados", "postres"] as CatalogSection[]).flatMap((s) =>
        sectionItems(s).map((x, i) => ({
          id: x.id,
          section: s,
          sort_order: i + 1,
          name: x.name.trim(),
          singular_name: (x.singular_name ?? "").trim(),
          size_note: x.size_note.trim(),
          description: x.description.trim(),
          price: x.price,
          flavors: x.flavors,
          veggie_price: s === "congelados" ? x.veggie_price : null,
          veggie_flavors: s === "congelados" ? x.veggie_flavors : [],
          image_url: x.image_url,
        }))
      );
      if (rows.length) {
        const r = await sb.from("catalog_items").upsert(rows);
        if (r.error) throw r.error;
      }

      setSavedDishIds(dishIds);
      setSavedItemIds(itemIds);
      const nowPhotos = [...dishes, ...catalog].flatMap((x) => (x.image_url ? [x.image_url] : []));
      const stale = savedPhotos.filter((u) => !nowPhotos.includes(u));
      setSavedPhotos(nowPhotos);
      if (stale.length) removePhotoFiles(stale).catch(console.error);
      showToast({ kind: "ok", text: "¡Cambios publicados! Ya se ven en la web." });
    } catch (e) {
      console.error(e);
      showToast({ kind: "error", text: "No se pudo guardar. Revisá tu conexión e intentá de nuevo." });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-cream/70">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Cargando…
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center text-cream">
        <AlertTriangle className="h-10 w-10 text-flame" />
        <p>La cuenta {session.user.email} no tiene permisos para editar el menú.</p>
        <button onClick={() => sb.auth.signOut()} className="rounded-full bg-ember px-5 py-2.5 font-semibold text-white">
          Cerrar sesión
        </button>
      </main>
    );
  }

  const previewHash = tab === "menu" ? "#menu" : `#${tab}`;
  const counts: Record<Tab, number> = {
    menu: dishes.length,
    congelados: sectionItems("congelados").length,
    postres: sectionItems("postres").length,
  };

  return (
    <div style={{ paddingBottom: 112 + badge }}>
      <header className="sticky top-0 z-40 border-b border-white/5 bg-carbon/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <Image src={LOGO_SRC} alt="" width={36} height={38} className="h-10 w-auto" />
            <div className="leading-tight">
              <p className="font-display font-bold text-flame">Panel El Caldero</p>
              <p className="max-w-[45vw] truncate text-[11px] text-cream/50">{session.user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <a href={`/${previewHash}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-cream/80 hover:bg-white/10">
              <Eye className="h-4 w-4" /> <span className="hidden sm:inline">Vista Previa</span>
            </a>
            <button onClick={() => sb.auth.signOut()} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-cream/80 hover:bg-white/10" aria-label="Cerrar sesión">
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
        <nav className="mx-auto grid max-w-3xl grid-cols-3 gap-1 px-4 pb-2" role="tablist">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[13px] font-semibold transition sm:text-sm ${
                tab === id ? "bg-flame text-carbon" : "text-cream/70 hover:bg-white/10"
              }`}
            >
              <Icon className="hidden h-4 w-4 sm:block" />
              {id === "menu" ? (
                <>
                  <span className="sm:hidden">Menú</span>
                  <span className="hidden sm:inline">{label}</span>
                </>
              ) : (
                label
              )}
              <span className={`rounded-full px-1.5 text-[11px] ${tab === id ? "bg-carbon/15" : "bg-white/10"}`}>{counts[id]}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-6">
        {tab === "menu" && (
          <>
            <section>
              <h2 className="mb-3 font-display text-xl font-bold text-cream">Configuración de la semana</h2>
              <div className="space-y-4 rounded-2xl bg-cream p-4 text-ink shadow-lg sm:p-5">
                <label className="block text-sm font-semibold">
                  Título de la semana
                  <input
                    value={config.week_title}
                    onChange={(e) => setConfig({ ...config, week_title: e.target.value })}
                    placeholder="Menú Semana del 30 Nov al 4 Dic"
                    className={`${inputCls} mt-1.5`}
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Aviso / cierre de pedidos
                  <input
                    value={config.notice}
                    onChange={(e) => setConfig({ ...config, notice: e.target.value })}
                    placeholder="Pedidos abiertos hasta el sábado"
                    className={`${inputCls} mt-1.5`}
                  />
                </label>
                <div className="flex items-center justify-between gap-4 rounded-xl bg-bone px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold">Mostrar macros y calorías</p>
                    <p className="text-xs text-ink/60">Se ven en las tarjetas de la web pública</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.show_macros}
                    aria-label="Mostrar macros y calorías"
                    onClick={() => setConfig({ ...config, show_macros: !config.show_macros })}
                    className={`relative h-7 w-12 shrink-0 rounded-full transition ${config.show_macros ? "bg-ember" : "bg-ink/25"}`}
                  >
                    <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${config.show_macros ? "left-[22px]" : "left-0.5"}`} />
                  </button>
                </div>
              </div>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-bold text-cream">Platos ({dishes.length})</h2>
              <div className="space-y-4">
                {dishes.map((d, i) => (
                  <DishEditor
                    key={d.id}
                    dish={d}
                    index={i}
                    total={dishes.length}
                    onChange={(nd) => updateDish(i, nd)}
                    onRemove={() => removeDish(i)}
                    onMove={(dir) => setDishes((arr) => move(arr, i, dir))}
                    onPhoto={(url) => setDishPhoto(i, url)}
                    onError={onError}
                  />
                ))}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    const used = new Set(dishes.map((d) => d.day));
                    addDish(["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"].find((x) => !used.has(x)) ?? "Extra");
                  }}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-white/20 py-4 font-semibold text-cream/80 transition hover:bg-white/5"
                >
                  <Plus className="h-5 w-5" /> Agregar plato del día
                </button>
                <button
                  type="button"
                  onClick={() => addDish("Variante semanal")}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-400/50 py-4 font-semibold text-emerald-300 transition hover:bg-emerald-400/10"
                >
                  <Leaf className="h-5 w-5" /> Agregar variante semanal / extra
                </button>
              </div>
            </section>
          </>
        )}

        {tab !== "menu" && (
          <>
            <section>
              <h2 className="mb-3 font-display text-xl font-bold text-cream">{tab === "congelados" ? "Texto de Congelados" : "Texto de Postres"}</h2>
              <div className="rounded-2xl bg-cream p-4 text-ink shadow-lg sm:p-5">
                <textarea
                  value={tab === "congelados" ? config.frozen_intro : config.desserts_intro}
                  onChange={(e) =>
                    setConfig(tab === "congelados" ? { ...config, frozen_intro: e.target.value } : { ...config, desserts_intro: e.target.value })
                  }
                  rows={4}
                  placeholder="Texto que aparece arriba de la sección (como la descripción de Instagram)"
                  className={`${inputCls} resize-y`}
                  aria-label="Texto de la sección"
                />
                <p className="mt-2 text-xs text-ink/50">
                  Precios por unidad. En la web se aclara que no están incluidos en los planes semanales.
                  {tab === "postres" && " El cliente elige con o sin azúcar y con o sin harina de trigo al pedir."}
                </p>
              </div>
            </section>

            <section>
              <h2 className="mb-3 font-display text-xl font-bold text-cream">
                Productos ({sectionItems(tab).length})
              </h2>
              <div className="space-y-4">
                {sectionItems(tab).map((it, i, arr) => (
                  <CatalogEditor
                    key={it.id}
                    item={it}
                    index={i}
                    total={arr.length}
                    onChange={(n) => updateItem(tab, i, n)}
                    onRemove={() => removeItem(tab, i)}
                    onMove={(dir) => replaceSection(tab, move(arr, i, dir))}
                    onPhoto={(url) => setItemPhoto(tab, i, url)}
                    onError={onError}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => replaceSection(tab, [...sectionItems(tab), emptyItem(tab, sectionItems(tab).length + 1)])}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-flame/50 py-4 font-semibold text-flame transition hover:bg-flame/10"
              >
                <Plus className="h-5 w-5" /> Agregar producto
              </button>
              {sectionItems(tab).length === 0 && (
                <p className="mt-3 text-center text-sm text-cream/50">Si no hay productos, la sección no se muestra en la web.</p>
              )}
            </section>
          </>
        )}
      </main>

      <div style={{ paddingBottom: badge }} className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-carbon/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl gap-3 px-4 py-3">
          <a
            href={`/${previewHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold text-cream hover:bg-white/5"
          >
            <Eye className="h-4 w-4" /> <span className="hidden sm:inline">Vista Previa</span>
          </a>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-ember py-3 font-semibold text-white shadow-lg shadow-ember/30 transition hover:bg-flame disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />} Guardar y Publicar Cambios
          </button>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed left-1/2 top-28 z-50 flex w-max max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold shadow-2xl ${
            toast.kind === "ok" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
          }`}
        >
          {toast.kind === "ok" ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <AlertTriangle className="h-5 w-5 shrink-0" />}
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    const sb = getSupabase();
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center text-cream/60">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }
  return session ? <Dashboard session={session} /> : <LoginForm />;
}
