"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Clock, MessageCircle, Flame, Leaf } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { DISH_TAGS, waLink, type Dish, type MenuConfig } from "@/lib/menu";
import DishTags from "./DishTags";

const WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];

function Macro({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  if (value === null || value === undefined) return null;
  return (
    <div className="flex flex-col items-center rounded-lg bg-bone px-2 py-1.5">
      <span className="text-sm font-bold text-ink">
        {Number(value)}
        <span className="text-[10px] font-medium text-ink/60">{unit}</span>
      </span>
      <span className="text-[10px] uppercase tracking-wide text-ink/60">{label}</span>
    </div>
  );
}

function DishCard({ dish, showMacros, withMedia }: { dish: Dish; showMacros: boolean; withMedia: boolean }) {
  const isWeekday = WEEKDAYS.includes(dish.day);
  const hasMacros = showMacros && [dish.kcal, dish.protein, dish.carbs, dish.fats].some((v) => v !== null);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-cream text-ink shadow-xl shadow-black/30 ring-1 ring-black/5 transition hover:-translate-y-0.5">
      {dish.image_url ? (
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-bone">
          <Image
            src={dish.image_url}
            alt={dish.name}
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-ember to-flame" aria-hidden />
        </div>
      ) : withMedia ? (
        // Si otros platos tienen foto, este muestra un placeholder de marca para que las tarjetas queden parejas.
        <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-gradient-to-br from-carbon-3 to-carbon" aria-hidden>
          <div className="absolute h-40 w-40 rounded-full bg-ember/25 blur-3xl" />
          <Image src="/logo-caldero.png" alt="" width={120} height={120} className="relative h-28 w-28 rounded-full object-cover opacity-90" />
          <span className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-ember to-flame" />
        </div>
      ) : (
        <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ember to-flame" aria-hidden />
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-ember">
          {isWeekday ? <Flame className="h-3.5 w-3.5" aria-hidden /> : <Leaf className="h-3.5 w-3.5" aria-hidden />}
          {dish.day}
        </span>
      </div>
      <h3 className="font-display text-xl font-semibold leading-snug text-ink">{dish.name}</h3>
      {dish.description && <p className="text-sm leading-relaxed text-ink/75">{dish.description}</p>}
      <DishTags tags={dish.tags} />
      {hasMacros && (
        <div className="mt-auto grid grid-cols-4 gap-1.5 pt-2">
          <Macro label="Kcal" value={dish.kcal} unit="" />
          <Macro label="Prot" value={dish.protein} unit="g" />
          <Macro label="Carb" value={dish.carbs} unit="g" />
          <Macro label="Grasa" value={dish.fats} unit="g" />
        </div>
      )}
      </div>
    </article>
  );
}

export default function MenuSection() {
  const [config, setConfig] = useState<MenuConfig | null>(null);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [filter, setFilter] = useState<string>("Todos");

  const load = useCallback(async () => {
    try {
      const sb = getSupabase();
      const [c, d] = await Promise.all([
        sb.from("menu_config").select("*").eq("id", 1).maybeSingle(),
        sb.from("menu_dishes").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
      ]);
      if (c.error || d.error) throw c.error ?? d.error;
      setConfig(c.data as MenuConfig | null);
      setDishes((d.data ?? []) as Dish[]);
      setStatus("ready");
    } catch (e) {
      console.error(e);
      setStatus("error");
    }
  }, []);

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
      .channel("public-menu")
      .on("postgres_changes", { event: "*", schema: "public", table: "menu_dishes" }, () => load())
      .on("postgres_changes", { event: "*", schema: "public", table: "menu_config" }, () => load())
      .subscribe();
    return () => {
      sb.removeChannel(channel);
    };
  }, [load]);

  const availableTags = useMemo(
    () => DISH_TAGS.filter((t) => dishes.some((d) => d.tags?.includes(t))),
    [dishes]
  );
  const activeFilter = filter !== "Todos" && !availableTags.includes(filter as (typeof DISH_TAGS)[number]) ? "Todos" : filter;
  const visible = activeFilter === "Todos" ? dishes : dishes.filter((d) => d.tags?.includes(activeFilter));

  const orderMessage = config?.week_title
    ? `Hola! Quiero pedir el ${config.week_title}.`
    : "Hola! Quiero pedir el menú de esta semana.";

  return (
    <section id="menu" className="relative bg-carbon-2 py-20 sm:py-28">
      <div className="grain pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-flame">Menú de la Semana</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-cream sm:text-5xl">
            {status === "loading" ? (
              <span className="inline-block h-10 w-72 animate-pulse rounded-lg bg-white/10 align-middle" />
            ) : (
              config?.week_title || "Menú de la Semana"
            )}
          </h2>
          {config?.notice && (
            <p className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-flame/40 bg-flame/10 px-4 py-2 text-sm font-medium text-cream">
              <Clock className="h-4 w-4 shrink-0 text-flame" aria-hidden /> {config.notice}
            </p>
          )}
        </div>

        {availableTags.length > 0 && (
          <div className="mt-10 flex flex-wrap justify-center gap-2" role="group" aria-label="Filtrar platos">
            {["Todos", ...availableTags].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilter(t)}
                aria-pressed={activeFilter === t}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  activeFilter === t
                    ? "bg-flame text-carbon shadow-lg shadow-flame/25"
                    : "border border-white/15 text-cream/80 hover:border-flame/60 hover:text-cream"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {status === "loading" &&
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 animate-pulse rounded-2xl bg-white/5" />
            ))}
          {status === "ready" &&
            visible.map((d) => (
              <DishCard key={d.id} dish={d} showMacros={!!config?.show_macros} withMedia={visible.some((x) => x.image_url)} />
            ))}
        </div>

        {status === "error" && (
          <p className="mt-6 text-center text-cream/70">
            No pudimos cargar el menú en este momento. Escribinos por WhatsApp y te lo pasamos al instante.
          </p>
        )}
        {status === "ready" && dishes.length === 0 && (
          <p className="mt-6 text-center text-cream/70">Estamos preparando el menú de esta semana. ¡Volvé pronto!</p>
        )}

        <div className="mt-12 text-center">
          <a
            href={waLink(orderMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-ember px-7 py-3.5 text-base font-semibold text-white shadow-xl shadow-ember/30 transition hover:bg-flame"
          >
            <MessageCircle className="h-5 w-5" aria-hidden /> Pedir este menú por WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
