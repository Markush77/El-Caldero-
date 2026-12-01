"use client";

import { waLink } from "@/lib/menu";
import { useCart } from "@/lib/cart";
import { useNetlifyBadgeOffset } from "@/lib/useNetlifyBadge";
import { WhatsAppIcon } from "./BrandIcons";

export default function WhatsAppFloat() {
  const badge = useNetlifyBadgeOffset();
  const { lines } = useCart();
  // Con un pedido armado, la barra de pedido ya tiene su botón de WhatsApp.
  if (lines.length > 0) return null;
  return (
    <a
      href={waLink("Hola! Quiero hacer un pedido de viandas.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
      style={{ bottom: 20 + badge }}
      className="fixed right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl shadow-black/40 transition-[transform,bottom] hover:scale-105"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
