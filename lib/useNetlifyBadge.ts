"use client";

import { useEffect, useState } from "react";

/**
 * Netlify inyecta en proyectos Free un iframe "Powered by Netlify" (#nl-badge-frame) fijo
 * abajo a la derecha. Devuelve cuántos px ocupa (0 si no está) para que los elementos fijos
 * propios (WhatsApp, barra de guardar) se corran y no queden tapados.
 */
export function useNetlifyBadgeOffset(): number {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const measure = () => {
      const el = document.getElementById("nl-badge-frame");
      if (!el) return setOffset(0);
      const r = el.getBoundingClientRect();
      const visible = r.height > 0 && getComputedStyle(el).display !== "none" && getComputedStyle(el).visibility !== "hidden";
      setOffset(visible ? Math.max(0, Math.round(window.innerHeight - r.top)) : 0);
    };
    measure();
    const mo = new MutationObserver(measure);
    mo.observe(document.body, { childList: true, subtree: false, attributes: true, attributeFilter: ["style", "class"] });
    window.addEventListener("resize", measure);
    const t = setInterval(measure, 2000);
    return () => {
      mo.disconnect();
      window.removeEventListener("resize", measure);
      clearInterval(t);
    };
  }, []);
  return offset;
}
