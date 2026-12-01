"use client";

import { useSyncExternalStore } from "react";
import { formatPrice, type CatalogItem } from "./menu";

/**
 * Carrito de congelados y postres: el cliente marca varios sabores (con cantidad) de distintos
 * productos y manda todo en un solo mensaje de WhatsApp.
 */

export type Group = "normal" | "veggie";
export type Line = { itemId: string; group: Group; flavor: string | null; qty: number };
export type DessertOpts = { sugar: "con" | "sin"; flour: "con" | "sin" };

type State = {
  lines: Line[];
  items: Record<string, CatalogItem>;
  opts: Record<string, DessertOpts>;
};

export const DEFAULT_OPTS: DessertOpts = { sugar: "con", flour: "con" };

const EMPTY: State = { lines: [], items: {}, opts: {} };
let state: State = EMPTY;
const listeners = new Set<() => void>();

function commit(next: State) {
  state = next;
  listeners.forEach((l) => l());
}

const same = (l: Line, itemId: string, group: Group, flavor: string | null) =>
  l.itemId === itemId && l.group === group && l.flavor === flavor;

export const cart = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  get: () => state,
  registerItems(items: CatalogItem[]) {
    const map = { ...state.items };
    items.forEach((i) => (map[i.id] = i));
    commit({ ...state, items: map });
  },
  qty(itemId: string, group: Group, flavor: string | null) {
    return state.lines.find((l) => same(l, itemId, group, flavor))?.qty ?? 0;
  },
  setQty(itemId: string, group: Group, flavor: string | null, qty: number) {
    const rest = state.lines.filter((l) => !same(l, itemId, group, flavor));
    const exists = state.lines.some((l) => same(l, itemId, group, flavor));
    let lines: Line[];
    if (qty <= 0) lines = rest;
    else if (exists) lines = state.lines.map((l) => (same(l, itemId, group, flavor) ? { ...l, qty } : l));
    else lines = [...rest, { itemId, group, flavor, qty }];
    commit({ ...state, lines });
  },
  setOpts(itemId: string, opts: DessertOpts) {
    commit({ ...state, opts: { ...state.opts, [itemId]: opts } });
  },
  clear() {
    commit({ ...state, lines: [] });
  },
};

export function useCart() {
  return useSyncExternalStore(cart.subscribe, cart.get, () => EMPTY);
}

const lowerFirst = (s: string) => (s ? s[0].toLocaleLowerCase("es") + s.slice(1) : s);

export type OrderLine = { key: string; line: Line; label: string; unitPrice: number | null; subtotal: number | null };

/** Arma las líneas del pedido: "Milanesa de carne", "Budín de zanahoria y nueces (sin azúcar)". */
export function buildOrder(s: State) {
  const lines: OrderLine[] = [];
  for (const line of s.lines) {
    const item = s.items[line.itemId];
    if (!item) continue;
    const base = item.singular_name?.trim() || item.name;
    let label = line.flavor ? `${base} de ${lowerFirst(line.flavor)}` : base;
    if (item.section === "postres") {
      const o = s.opts[item.id] ?? DEFAULT_OPTS;
      const extras = [o.sugar === "sin" ? "sin azúcar" : "con azúcar"];
      if (o.flour === "sin") extras.push("sin harina de trigo");
      label += ` (${extras.join(", ")})`;
    }
    const unitPrice = line.group === "veggie" ? item.veggie_price : item.price;
    lines.push({
      key: `${line.itemId}|${line.group}|${line.flavor ?? ""}`,
      line,
      label,
      unitPrice,
      subtotal: unitPrice === null ? null : unitPrice * line.qty,
    });
  }
  // Mismo orden que en la web: congelados primero, después postres, y por orden de producto.
  lines.sort((a, b) => {
    const ia = s.items[a.line.itemId];
    const ib = s.items[b.line.itemId];
    if (ia.section !== ib.section) return ia.section === "congelados" ? -1 : 1;
    return ia.sort_order - ib.sort_order;
  });
  const total = lines.reduce((t, l) => t + (l.subtotal ?? 0), 0);
  const hasUnknown = lines.some((l) => l.subtotal === null);
  const count = lines.reduce((t, l) => t + l.line.qty, 0);

  const text = [
    "Hola! Quiero hacer este pedido:",
    ...lines.map((l) => `• ${l.line.qty} × ${l.label} — ${l.subtotal === null ? "precio a consultar" : formatPrice(l.subtotal)}`),
    "",
    total > 0 ? `Total: ${formatPrice(total)}${hasUnknown ? " + lo que tenga precio a consultar" : ""}` : "¿Me pasás el precio?",
  ].join("\n");

  return { lines, total, hasUnknown, count, text };
}
