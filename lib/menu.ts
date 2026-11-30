export const DISH_TAGS = [
  "Apto Celíacos",
  "Apto Hipertensos",
  "Apto Diabéticos",
  "Sin Lactosa",
  "Veggie",
  "Alto en Proteína",
] as const;

export type DishTag = (typeof DISH_TAGS)[number];

export const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Variante semanal", "Opción Veggie", "Extra"] as const;

export type MenuConfig = {
  id: number;
  week_title: string;
  notice: string;
  show_macros: boolean;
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
