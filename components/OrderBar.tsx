"use client";

import { useState } from "react";
import { ChevronUp, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { buildOrder, cart, useCart } from "@/lib/cart";
import { formatPrice, waLink } from "@/lib/menu";
import { useNetlifyBadgeOffset } from "@/lib/useNetlifyBadge";
import { WhatsAppIcon } from "./BrandIcons";

/** Altura aproximada de la barra cerrada, para que el botón flotante de WhatsApp se corra arriba. */
export const ORDER_BAR_HEIGHT = 84;

export default function OrderBar() {
  const s = useCart();
  const badge = useNetlifyBadgeOffset();
  const [open, setOpen] = useState(false);
  const order = buildOrder(s);
  if (order.count === 0) return null;

  return (
    <>
    {/* Espacio al final de la página para que la barra no tape el footer */}
    <div style={{ height: ORDER_BAR_HEIGHT + badge }} aria-hidden />
    <div
      style={{ paddingBottom: badge }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-flame/30 bg-carbon/97 shadow-[0_-12px_40px_rgba(0,0,0,0.45)] backdrop-blur"
      role="region"
      aria-label="Tu pedido"
    >
      {open && (
        <div className="mx-auto max-h-[45vh] max-w-3xl overflow-y-auto px-4 pt-4">
          <ul className="divide-y divide-white/10">
            {order.lines.map(({ key, line, label, subtotal }) => (
              <li key={key} className="flex items-center gap-3 py-2.5 text-sm text-cream">
                <span className="flex-1">{label}</span>
                <span className="inline-flex items-center rounded-full bg-white/10">
                  <button
                    type="button"
                    onClick={() => cart.setQty(line.itemId, line.group, line.flavor, line.qty - 1)}
                    className="rounded-full p-1.5 hover:bg-white/10"
                    aria-label={`Quitar uno de ${label}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-5 text-center font-semibold">{line.qty}</span>
                  <button
                    type="button"
                    onClick={() => cart.setQty(line.itemId, line.group, line.flavor, line.qty + 1)}
                    className="rounded-full p-1.5 hover:bg-white/10"
                    aria-label={`Agregar otro de ${label}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </span>
                <span className="w-20 text-right font-semibold text-flame">{subtotal === null ? "a consultar" : formatPrice(subtotal)}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              cart.clear();
              setOpen(false);
            }}
            className="mt-1 inline-flex items-center gap-1.5 py-2 text-xs font-medium text-cream/50 hover:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" /> Vaciar pedido
          </button>
        </div>
      )}

      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-3 text-left text-cream"
        >
          <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-flame/15 text-flame">
            <ShoppingBag className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-flame px-1 text-[11px] font-bold text-carbon">
              {order.count}
            </span>
          </span>
          <span className="min-w-0">
            <span className="block text-xs text-cream/60">Tu pedido {open ? "" : "· ver detalle"}</span>
            <span className="block truncate font-display text-lg font-bold">
              {order.total > 0 ? formatPrice(order.total) : "Precio a consultar"}
              {order.total > 0 && order.hasUnknown && <span className="hidden font-sans text-xs font-medium text-cream/60 sm:inline"> + a consultar</span>}
            </span>
          </span>
          <ChevronUp className={`h-4 w-4 shrink-0 text-cream/50 transition ${open ? "" : "rotate-180"}`} aria-hidden />
        </button>
        <a
          href={waLink(order.text)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-105 sm:px-5"
        >
          <WhatsAppIcon className="h-5 w-5" /> Enviar pedido
        </a>
      </div>
    </div>
    </>
  );
}
