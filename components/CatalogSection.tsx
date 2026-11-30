"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Leaf, MessageCircle, Snowflake, Cookie, Tag } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { formatPrice, waLink, type CatalogItem, type CatalogSection as Section } from "@/lib/menu";

type Pick = { group: "normal" | "veggie"; flavor: string } | null;
type Sugar = "con" | "sin";

const COPY: Record<Section, { eyebrow: string; title: string; icon: typeof Snowflake; label: string }> = {
  congelados: { eyebrow: "Congelados", title: "Menús frescos para congelar", icon: Snowflake, label: "congelados" },
  postres: { eyebrow: "Preparaciones dulces", title: "Opción merienda, colación o postre", icon: Cookie, label: "preparaciones dulces" },
};

function FlavorChips({
  flavors,
  group,
  pick,
  onPick,
  veggie,
}: {
  flavors: string[];
  group: "normal" | "veggie";
  pick: Pick;
  onPick: (p: Pick) => void;
  veggie?: boolean;
}) {
  if (!flavors.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {flavors.map((f) => {
        const on = pick?.group === group && pick.flavor === f;
        return (
          <li key={f}>
            <button
              type="button"
              onClick={() => onPick(on ? null : { group, flavor: f })}
              aria-pressed={on}
              className={`rounded-full px-3 py-1 text-[13px] font-medium ring-1 ring-inset transition ${
                on
                  ? veggie
                    ? "bg-emerald-600 text-white ring-emerald-600"
                    : "bg-ember text-white ring-ember"
                  : veggie
                    ? "bg-emerald-50 text-emerald-900 ring-emerald-200 hover:bg-emerald-100"
                    : "bg-bone text-ink ring-ink/10 hover:ring-ember/50"
              }`}
            >
              {f}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function ItemCard({ item, section }: { item: CatalogItem; section: Section }) {
  const [pick, setPick] = useState<Pick>(null);
  const [sugar, setSugar] = useState<Sugar>("con");
  const hasVeggie = item.veggie_price !== null || item.veggie_flavors.length > 0;
  const isDessert = section === "postres";

  const fullName = item.size_note ? `${item.name} (${item.size_note})` : item.name;
  const chosenPrice = pick?.group === "veggie" ? item.veggie_price : item.price;
  const parts = [`Hola! Quiero pedir ${fullName}`];
  if (pick) parts.push(`sabor ${pick.flavor}${pick.group === "veggie" ? " (vegetariana)" : ""}`);
  if (isDessert) parts.push(sugar === "sin" ? "sin azúcar" : "con azúcar");
  let message = parts.join(", ");
  if (pick && chosenPrice !== null) message += ` - ${formatPrice(chosenPrice)}`;
  message += ".";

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
              <Tag className="h-4 w-4" aria-hidden /> Consultá el precio por WhatsApp
            </p>
          )}
          <FlavorChips flavors={item.flavors} group="normal" pick={pick} onPick={setPick} />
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
            <FlavorChips flavors={item.veggie_flavors} group="veggie" pick={pick} onPick={setPick} veggie />
          </div>
        )}

        {isDessert && (
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink/50">¿Cómo lo querés?</p>
            <div className="mt-2 inline-flex rounded-full bg-bone p-1" role="radiogroup" aria-label="Azúcar">
              {(["con", "sin"] as Sugar[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={sugar === s}
                  onClick={() => setSugar(s)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                    sugar === s ? "bg-ember text-white shadow" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {s === "con" ? "Con azúcar" : "Sin azúcar"}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto pt-6">
          <a
            href={waLink(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full border-2 border-ember py-3 font-semibold text-ember transition hover:bg-ember hover:text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            {pick ? `Pedir ${item.name}: ${pick.flavor}` : `Pedir ${item.name}`}
          </a>
          {(item.flavors.length > 0 || item.veggie_flavors.length > 0) && !pick && (
            <p className="mt-2 text-center text-xs text-ink/45">Tocá un sabor para incluirlo en tu pedido</p>
          )}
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
      if (!d.error) setItems((d.data ?? []) as CatalogItem[]);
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
            <ItemCard key={it.id} item={it} section={section} />
          ))}
        </div>
      </div>
    </section>
  );
}
