"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Leaf, Snowflake, Cookie, Tag, Minus, Plus, ShoppingBag } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { formatPrice, type CatalogItem, type CatalogSection as Section } from "@/lib/menu";
import { cart, useCart, DEFAULT_OPTS, type Group, type DessertOpts } from "@/lib/cart";

const COPY: Record<Section, { eyebrow: string; title: string; icon: typeof Snowflake }> = {
  congelados: { eyebrow: "Congelados", title: "Menús frescos para congelar", icon: Snowflake },
  postres: { eyebrow: "Preparaciones dulces", title: "Opción merienda, colación o postre", icon: Cookie },
};

/** Chip de sabor: tocar lo agrega al pedido; una vez agregado muestra − cantidad +. */
function FlavorChip({ itemId, group, flavor, veggie }: { itemId: string; group: Group; flavor: string; veggie?: boolean }) {
  useCart();
  const qty = cart.qty(itemId, group, flavor);
  const set = (n: number) => cart.setQty(itemId, group, flavor, n);

  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={() => set(1)}
        className={`inline-flex items-center gap-1 rounded-full py-1.5 pl-3 pr-2.5 text-[13px] font-medium ring-1 ring-inset transition ${
          veggie
            ? "bg-emerald-50 text-emerald-900 ring-emerald-200 hover:bg-emerald-100"
            : "bg-bone text-ink ring-ink/10 hover:ring-ember/50"
        }`}
        aria-label={`Agregar ${flavor}`}
      >
        {flavor} <Plus className="h-3.5 w-3.5 opacity-50" aria-hidden />
      </button>
    );
  }
  return (
    <span
      className={`inline-flex items-center rounded-full text-[13px] font-semibold text-white shadow ${veggie ? "bg-emerald-600" : "bg-ember"}`}
    >
      <button type="button" onClick={() => set(qty - 1)} className="rounded-full p-1.5 hover:bg-black/15" aria-label={`Quitar uno de ${flavor}`}>
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="px-0.5">
        {flavor} <span className="rounded-full bg-white/25 px-1.5">{qty}</span>
      </span>
      <button type="button" onClick={() => set(qty + 1)} className="rounded-full p-1.5 hover:bg-black/15" aria-label={`Agregar otro de ${flavor}`}>
        <Plus className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}

/** Para productos sin sabores (ej. Pan integral): botón Agregar / − cantidad +. */
function QtyControl({ itemId }: { itemId: string }) {
  useCart();
  const qty = cart.qty(itemId, "normal", null);
  const set = (n: number) => cart.setQty(itemId, "normal", null, n);
  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={() => set(1)}
        className="inline-flex items-center gap-1.5 rounded-full bg-bone px-4 py-2 text-sm font-semibold text-ink ring-1 ring-inset ring-ink/10 hover:ring-ember/50"
      >
        <Plus className="h-4 w-4" /> Agregar al pedido
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-ember text-sm font-semibold text-white shadow">
      <button type="button" onClick={() => set(qty - 1)} className="rounded-full p-2 hover:bg-black/15" aria-label="Quitar uno">
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-6 text-center">{qty}</span>
      <button type="button" onClick={() => set(qty + 1)} className="rounded-full p-2 hover:bg-black/15" aria-label="Agregar otro">
        <Plus className="h-4 w-4" />
      </button>
    </span>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-bone p-1" role="radiogroup" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${value === v ? "bg-ember text-white shadow" : "text-ink/60 hover:text-ink"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function ItemCard({ item }: { item: CatalogItem }) {
  const s = useCart();
  const isDessert = item.section === "postres";
  const hasVeggie = item.veggie_price !== null || item.veggie_flavors.length > 0;
  const hasFlavors = item.flavors.length > 0 || item.veggie_flavors.length > 0;
  const opts: DessertOpts = s.opts[item.id] ?? DEFAULT_OPTS;
  const inCart = s.lines.filter((l) => l.itemId === item.id).reduce((t, l) => t + l.qty, 0);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-cream text-ink shadow-xl shadow-black/30 ring-1 ring-black/5">
      {item.image_url ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-bone">
          <Image src={item.image_url} alt={item.name} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          <span className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-ember to-flame" aria-hidden />
        </div>
      ) : (
        <span className="h-1 bg-gradient-to-r from-ember to-flame" aria-hidden />
      )}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 className="font-display text-2xl font-semibold">{item.name}</h3>
          {item.size_note && <span className="text-xs font-semibold uppercase tracking-wider text-ink/50">{item.size_note}</span>}
        </div>
        {item.description && <p className="mt-2 text-sm leading-relaxed text-ink/70">{item.description}</p>}

        <div className="mt-4">
          {item.price !== null ? (
            <p className="font-display text-3xl font-bold text-ember">
              {formatPrice(item.price)}
              <span className="ml-1 font-sans text-xs font-medium text-ink/50">c/u</span>
            </p>
          ) : (
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-ember">
              <Tag className="h-4 w-4" aria-hidden /> Consultá gusto y precio por WhatsApp
            </p>
          )}
          {item.flavors.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.flavors.map((f) => (
                <FlavorChip key={f} itemId={item.id} group="normal" flavor={f} />
              ))}
            </div>
          )}
        </div>

        {hasVeggie && (
          <div className="mt-5 border-t border-dashed border-ink/15 pt-4">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-emerald-700">
                <Leaf className="h-4 w-4" aria-hidden /> Opción vegetariana
              </span>
              {item.veggie_price !== null && (
                <span className="font-display text-2xl font-bold text-emerald-700">
                  {formatPrice(item.veggie_price)}
                  <span className="ml-1 font-sans text-xs font-medium text-ink/50">c/u</span>
                </span>
              )}
            </p>
            {item.veggie_flavors.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.veggie_flavors.map((f) => (
                  <FlavorChip key={f} itemId={item.id} group="veggie" flavor={f} veggie />
                ))}
              </div>
            )}
          </div>
        )}

        {isDessert && (
          <div className="mt-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink/50">¿Cómo lo querés?</p>
            <div className="flex flex-wrap gap-2">
              <Segmented
                label="Azúcar"
                value={opts.sugar}
                options={[
                  ["con", "Con azúcar"],
                  ["sin", "Sin azúcar"],
                ]}
                onChange={(v) => cart.setOpts(item.id, { ...opts, sugar: v })}
              />
              <Segmented
                label="Harina"
                value={opts.flour}
                options={[
                  ["con", "Con harina de trigo"],
                  ["sin", "Sin harina de trigo"],
                ]}
                onChange={(v) => cart.setOpts(item.id, { ...opts, flour: v })}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-5">
          {!hasFlavors && <QtyControl itemId={item.id} />}
          <p className="mt-3 flex items-center gap-1.5 text-xs text-ink/50">
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
            {inCart > 0
              ? `${inCart} en tu pedido · lo enviás abajo por WhatsApp`
              : hasFlavors
                ? "Tocá todos los sabores que quieras para sumarlos a tu pedido"
                : "Sumalo a tu pedido y envialo abajo por WhatsApp"}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function CatalogSection({ section }: { section: Section }) {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [intro, setIntro] = useState("");
  const [ready, setReady] = useState(false);
  const copy = COPY[section];
  const Icon = copy.icon;

  const load = useCallback(async () => {
    try {
      const sb = getSupabase();
      const [c, d] = await Promise.all([
        sb.from("menu_config").select("frozen_intro, desserts_intro").eq("id", 1).maybeSingle(),
        sb.from("catalog_items").select("*").eq("section", section).order("sort_order").order("created_at"),
      ]);
      if (c.data) setIntro(section === "congelados" ? c.data.frozen_intro : c.data.desserts_intro);
      if (!d.error) {
        const list = (d.data ?? []) as CatalogItem[];
        setItems(list);
        cart.registerItems(list);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setReady(true);
    }
  }, [section]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch from external store
    load();
    let sb;
    try {
      sb = getSupabase();
    } catch {
      return;
    }
    const channel = sb
      .channel(`catalog-${section}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "catalog_items" }, () => load())
      .on("postgres_changes", { event: "*", schema: "public", table: "menu_config" }, () => load())
      .subscribe();
    return () => {
      sb.removeChannel(channel);
    };
  }, [load, section]);

  // Si la dueña deja la sección vacía, no se muestra.
  if (ready && items.length === 0) return null;

  return (
    <section id={section} className={`relative py-20 sm:py-28 ${section === "congelados" ? "bg-carbon" : "bg-carbon-2"}`}>
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.25em] text-flame">
            <Icon className="h-4 w-4" aria-hidden /> {copy.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold text-cream sm:text-5xl">{copy.title}</h2>
          {intro && <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-cream/75 sm:text-lg">{intro}</p>}
          <p className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-flame/40 bg-flame/10 px-4 py-2 text-sm font-medium text-cream">
            <Tag className="h-4 w-4 shrink-0 text-flame" aria-hidden /> Precio por unidad · No incluido en los planes semanales
          </p>
        </div>

        <div className={`mt-12 grid gap-5 sm:grid-cols-2 ${items.length >= 3 && section === "postres" ? "lg:grid-cols-3" : ""}`}>
          {!ready && Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-72 animate-pulse rounded-2xl bg-white/5" />)}
          {items.map((it) => (
            <ItemCard key={it.id} item={it} />
          ))}
        </div>
      </div>
    </section>
  );
}
