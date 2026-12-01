// Sin etiqueta para celíacos: la cocina tiene riesgo de contaminación cruzada.
export const DISH_TAGS = [
  "Vegetariano",
  "Apto Hipertensos",
  "Apto Diabéticos",
  "Sin Lactosa",
  "Alto en Proteína",
] as const;

export type DishTag = (typeof DISH_TAGS)[number];

export const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Variante semanal", "Extra"] as const;

export type MenuConfig = {
  id: number;
  week_title: string;
  notice: string;
  show_macros: boolean;
  frozen_intro: string;
  desserts_intro: string;
  updated_at?: string;
};

export type Dish = {
  id: string;
  day: string;
  sort_order: number;
  name: string;
  description: string;
  tags: string[];
  kcal: number | null;
  protein: number | null;
  carbs: number | null;
  fats: number | null;
  image_url: string | null;
};

export type CatalogSection = "congelados" | "postres";

/** Producto con precio unitario (congelados / postres). No forma parte de los planes semanales. */
export type CatalogItem = {
  id: string;
  section: CatalogSection;
  sort_order: number;
  name: string;
  /** Nombre en singular para el pedido: "Milanesa" -> "Milanesa de carne". Vacío = usa `name`. */
  singular_name: string;
  size_note: string;
  description: string;
  price: number | null;
  flavors: string[];
  veggie_price: number | null;
  veggie_flavors: string[];
  image_url: string | null;
};

export function formatPrice(n: number) {
  return "$" + n.toLocaleString("es-UY");
}

export const LOGO_SRC = "/logo-caldero.webp";

export const PHOTO_BUCKET = "dish-photos";

/** Path inside the bucket for a public Storage URL (null if it is not one of ours). */
export function photoPathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const marker = `/object/public/${PHOTO_BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

export const WHATSAPP_NUMBER = "59898121007";
export const PHONE_DISPLAY = "098 121 007";
export const INSTAGRAM_URL = "https://www.instagram.com/elcaldero_viandas/";
export const INSTAGRAM_HANDLE = "@elcaldero_viandas";

export function waLink(message?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
