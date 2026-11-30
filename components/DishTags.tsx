import { Check } from "lucide-react";

const TAG_STYLE: Record<string, string> = {
  "Apto Celíacos": "bg-amber-100 text-amber-900 ring-amber-300",
  "Apto Hipertensos": "bg-sky-100 text-sky-900 ring-sky-300",
  "Apto Diabéticos": "bg-violet-100 text-violet-900 ring-violet-300",
  "Sin Lactosa": "bg-stone-100 text-stone-800 ring-stone-300",
  Veggie: "bg-emerald-100 text-emerald-900 ring-emerald-300",
  "Alto en Proteína": "bg-orange-100 text-orange-900 ring-orange-300",
};

/** Renders nothing at all when a dish has no tags. */
export default function DishTags({ tags }: { tags: string[] | null | undefined }) {
  if (!tags || tags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Aptitud alimentaria">
      {tags.map((t) => (
        <li
          key={t}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
            TAG_STYLE[t] ?? "bg-stone-100 text-stone-800 ring-stone-300"
          }`}
        >
          {t.startsWith("Apto") && <Check className="h-3 w-3" aria-hidden />}
          {t}
        </li>
      ))}
    </ul>
  );
}
