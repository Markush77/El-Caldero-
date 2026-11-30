"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Menu, X, MessageCircle } from "lucide-react";
import { LOGO_SRC, waLink } from "@/lib/menu";

const links = [
  { href: "#menu", label: "Menú de la Semana" },
  { href: "#planes", label: "Planes" },
  { href: "#congelados", label: "Congelados" },
  { href: "#postres", label: "Postres" },
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#preguntas", label: "Preguntas" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "bg-carbon/95 backdrop-blur border-b border-white/5" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="#inicio" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Image src={LOGO_SRC} alt="" width={40} height={42} className="h-11 w-auto" priority />
          <span className="leading-none">
            <span className="block font-display text-lg font-bold tracking-wide text-flame">EL CALDERO</span>
            <span className="block text-[11px] text-cream/70">de magia y sabor</span>
          </span>
        </a>

        <ul className="hidden items-center gap-7 text-sm text-cream/80 xl:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="transition-colors hover:text-flame">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href={waLink("Hola! Quiero hacer un pedido de viandas.")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full bg-ember px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-ember/30 transition hover:bg-flame sm:inline-flex"
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Pedir por WhatsApp
          </a>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-cream hover:bg-white/10 xl:hidden"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-white/5 px-4 pb-5 xl:hidden">
          <ul className="flex flex-col py-2">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="block py-3 text-base text-cream/90 hover:text-flame">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={waLink("Hola! Quiero hacer un pedido de viandas.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full bg-ember px-4 py-3 font-semibold text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Pedir por WhatsApp
          </a>
        </div>
      )}
    </header>
  );
}
