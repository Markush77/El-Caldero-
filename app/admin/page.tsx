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
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { DAYS, DISH_TAGS, PHOTO_BUCKET, photoPathFromUrl, type Dish, type MenuConfig } from "@/lib/menu";
import { compressImage } from "@/lib/image";
import { useNetlifyBadgeOffset } from "@/lib/useNetlifyBadge";

type Toast = { kind: "ok" | "error"; text: string } | null;
type MacroKey = "kcal" | "protein" | "carbs" | "fats";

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

const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink/35 outline-none transition focus:border-ember focus:ring-2 focus:ring-ember/25";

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
          <Image src="/logo-caldero.png" alt="" width={72} height={72} className="h-18 w-18 rounded-full object-cover" priority />
          <h1 className="mt-4 font-display text-2xl font-bold">Panel El Caldero</h1>
          <p className="mt-1 text-sm text-ink/60">Ingresá para editar el menú semanal</p>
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
      const path = `${dish.id}/${Date.now()}.${ext}`;
      const sb = getSupabase();
      const { error } = await sb.storage.from(PHOTO_BUCKET).upload(path, blob, {
        contentType: blob.type,
        cacheControl: "31536000",
        upsert: false,
      });
      if (error) throw error;
      onPhoto(sb.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl);
    } catch (e) {
      console.error(e);
      onError("No se pudo subir la foto. Probá de nuevo.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const set = <K extends keyof Dish>(k: K, v: Dish[K]) => onChange({ ...dish, [k]: v });
  const toggleTag = (t: string) =>
    set("tags", dish.tags.includes(t) ? dish.tags.filter((x) => x !== t) : [...dish.tags, t]);
  const setMacro = (k: MacroKey, raw: string) => set(k, raw === "" ? null : Number(raw));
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
        <button type="button" onClick={() => onMove(-1)} disabled={index === 0} className="rounded-lg p-2.5 text-ink/60 hover:bg-ink/5 disabled:opacity-25" aria-label="Subir">
          <ArrowUp className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} className="rounded-lg p-2.5 text-ink/60 hover:bg-ink/5 disabled:opacity-25" aria-label="Bajar">
          <ArrowDown className="h-4 w-4" />
        </button>
        <button type="button" onClick={onRemove} className="rounded-lg p-2.5 text-red-600 hover:bg-red-50" aria-label="Eliminar plato">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
        aria-label="Foto del plato"
      />
      {dish.image_url ? (
        <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-xl bg-bone sm:aspect-[16/9]">
          <Image src={dish.image_url} alt={dish.name || "Foto del plato"} fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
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
              onClick={() => onPhoto(null)}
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
          {uploading ? "Subiendo foto…" : "Agregar foto del plato (opcional)"}
        </button>
      )}

      <input value={dish.name} onChange={(e) => set("name", e.target.value)} placeholder="Nombre del plato" className={`${inputCls} mt-3 font-semibold`} aria-label="Nombre del plato" />
      <textarea
        value={dish.description}
        onChange={(e) => set("description", e.target.value)}
        placeholder="Descripción / guarnición"
        rows={2}
        className={`${inputCls} mt-2 resize-y`}
        aria-label="Descripción"
      />

      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-ink/50">Etiquetas (opcional)</p>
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

      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-ink/50">Macros (opcional)</p>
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
              onChange={(e) => setMacro(k, e.target.value)}
              className={`${inputCls} mt-1 px-2 py-2 text-center`}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

function Dashboard({ session }: { session: Session }) {
  const sb = getSupabase();
  const [config, setConfig] = useState<MenuConfig>({ id: 1, week_title: "", notice: "", show_macros: false });
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [originalIds, setOriginalIds] = useState<string[]>([]);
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

  useEffect(() => {
    (async () => {
      const [adm, c, d] = await Promise.all([
        sb.rpc("is_caldero_admin"),
        sb.from("menu_config").select("*").eq("id", 1).maybeSingle(),
        sb.from("menu_dishes").select("*").order("sort_order").order("created_at"),
      ]);
      setIsAdmin(adm.data === true);
      if (c.data) setConfig(c.data as MenuConfig);
      const list = ((d.data ?? []) as Dish[]).map((x) => ({ ...x, tags: x.tags ?? [] }));
      setDishes(list);
      setOriginalIds(list.map((x) => x.id));
      setSavedPhotos(list.flatMap((x) => (x.image_url ? [x.image_url] : [])));
      setLoading(false);
    })();
  }, [sb]);

  const updateDish = (i: number, d: Dish) => setDishes((arr) => arr.map((x, j) => (j === i ? d : x)));
  const removePhotoFiles = useCallback(
    async (urls: (string | null)[]) => {
      const paths = urls.map(photoPathFromUrl).filter((p): p is string => !!p);
      if (paths.length) await sb.storage.from(PHOTO_BUCKET).remove(paths);
    },
    [sb]
  );
  const setDishPhoto = (i: number, url: string | null) => {
    const prev = dishes[i]?.image_url ?? null;
    // Una foto subida en esta sesión y todavía no publicada se puede borrar ya.
    if (prev && prev !== url && !savedPhotos.includes(prev)) removePhotoFiles([prev]);
    setDishes((arr) => arr.map((x, j) => (j === i ? { ...x, image_url: url } : x)));
  };
  const removeDish = (i: number) => {
    const d = dishes[i];
    if (d.name && !confirm(`¿Eliminar "${d.name}"?`)) return;
    setDishes((arr) => arr.filter((_, j) => j !== i));
  };
  const moveDish = (i: number, dir: -1 | 1) =>
    setDishes((arr) => {
      const next = [...arr];
      const j = i + dir;
      if (j < 0 || j >= next.length) return arr;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const addDish = (day: string) => setDishes((arr) => [...arr, emptyDish(day, arr.length + 1)]);

  async function save() {
    const invalid = dishes.findIndex((d) => !d.name.trim());
    if (invalid !== -1) {
      showToast({ kind: "error", text: `El plato #${invalid + 1} (${dishes[invalid].day}) no tiene nombre.` });
      return;
    }
    setSaving(true);
    try {
      const cfg = await sb
        .from("menu_config")
        .upsert({ id: 1, week_title: config.week_title.trim(), notice: config.notice.trim(), show_macros: config.show_macros, updated_at: new Date().toISOString() });
      if (cfg.error) throw cfg.error;

      const currentIds = dishes.map((d) => d.id);
      const removed = originalIds.filter((id) => !currentIds.includes(id));
      if (removed.length) {
        const del = await sb.from("menu_dishes").delete().in("id", removed);
        if (del.error) throw del.error;
      }
      if (dishes.length) {
        const rows = dishes.map((d, i) => ({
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
        }));
        const up = await sb.from("menu_dishes").upsert(rows);
        if (up.error) throw up.error;
      }
      setOriginalIds(currentIds);
      const nowPhotos = dishes.flatMap((d) => (d.image_url ? [d.image_url] : []));
      const stale = savedPhotos.filter((u) => !nowPhotos.includes(u));
      setSavedPhotos(nowPhotos);
      if (stale.length) removePhotoFiles(stale).catch(console.error);
      showToast({ kind: "ok", text: "¡Menú publicado! Ya se ve en la web." });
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
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Cargando menú…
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

  return (
    <div style={{ paddingBottom: 112 + badge }}>
      <header className="sticky top-0 z-40 border-b border-white/5 bg-carbon/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <Image src="/logo-caldero.png" alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
            <div className="leading-tight">
              <p className="font-display font-bold text-flame">Panel El Caldero</p>
              <p className="max-w-[45vw] truncate text-[11px] text-cream/50">{session.user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <a href="/#menu" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-cream/80 hover:bg-white/10">
              <Eye className="h-4 w-4" /> <span className="hidden sm:inline">Vista Previa</span>
            </a>
            <button onClick={() => sb.auth.signOut()} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-cream/80 hover:bg-white/10" aria-label="Cerrar sesión">
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-6">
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
              Aviso / fecha límite de pedidos
              <input
                value={config.notice}
                onChange={(e) => setConfig({ ...config, notice: e.target.value })}
                placeholder="Pedidos abiertos hasta el domingo 20:00 hs"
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
          <div className="mb-3 flex items-end justify-between">
            <h2 className="font-display text-xl font-bold text-cream">Platos ({dishes.length})</h2>
          </div>
          <div className="space-y-4">
            {dishes.map((d, i) => (
              <DishEditor
                key={d.id}
                dish={d}
                index={i}
                total={dishes.length}
                onChange={(nd) => updateDish(i, nd)}
                onRemove={() => removeDish(i)}
                onMove={(dir) => moveDish(i, dir)}
                onPhoto={(url) => setDishPhoto(i, url)}
                onError={(msg) => showToast({ kind: "error", text: msg })}
              />
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => addDish("Opción Veggie")}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-flame/50 py-4 font-semibold text-flame transition hover:bg-flame/10"
            >
              <Plus className="h-5 w-5" /> Agregar plato extra / Opción Veggie
            </button>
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
          </div>
        </section>
      </main>

      <div style={{ paddingBottom: badge }} className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-carbon/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl gap-3 px-4 py-3">
          <a
            href="/#menu"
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
          className={`fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold shadow-2xl ${
            toast.kind === "ok" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
          }`}
        >
          {toast.kind === "ok" ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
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
