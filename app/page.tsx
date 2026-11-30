import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  Stethoscope,
  Truck,
  ChefHat,
  Check,
  CalendarDays,
  ClipboardList,
  Snowflake,
  MapPin,
  Plus,
  Phone,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import MenuSection from "@/components/MenuSection";
import { InstagramIcon, WhatsAppIcon } from "@/components/BrandIcons";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, PHONE_DISPLAY, waLink } from "@/lib/menu";

const benefits = [
  { icon: BadgeCheck, title: "Aval Nutricional", text: "Menús equilibrados y macro-completos, pensados para que comas rico y bien toda la semana." },
  { icon: Stethoscope, title: "Asesoría Personalizada", text: "Posibilidad de complementar tu plan con asesoría nutricional según tus objetivos." },
  { icon: Truck, title: "Logística Resuelta", text: "Entregas programadas 2 veces por semana para máxima frescura, directo en tu puerta." },
  { icon: ChefHat, title: "Sabor Casero", text: "Cocina artesanal con ingredientes reales. Solo calentás y disfrutás." },
];

const steps = [
  { icon: ClipboardList, title: "Elegí tu plan", text: "Semanal (5 viandas) o mensual (20 viandas). Nos escribís por WhatsApp y coordinamos." },
  { icon: CalendarDays, title: "Mirá el menú", text: "Cada semana publicamos el menú en esta web. Pedidos abiertos hasta el domingo." },
  { icon: Truck, title: "Recibí 2 envíos", text: "Entregamos 2 veces por semana, de 10:00 a 13:00 hs, para que todo llegue fresco." },
  { icon: Snowflake, title: "Calentá y disfrutá", text: "Conservá en heladera y calentá en microondas u horno. ¡Listo en minutos!" },
];

const faqs = [
  {
    q: "¿Cómo son los 2 envíos semanales?",
    a: "Repartimos la semana en dos entregas (por ejemplo, lunes y miércoles) en el horario de 10:00 a 13:00 hs. Así tus viandas llegan siempre frescas y no tenés que ocupar toda la heladera.",
  },
  {
    q: "¿Cómo conservo y caliento las viandas?",
    a: "Guardalas en heladera apenas las recibas (se mantienen perfectas hasta 3–4 días). Para calentar: 2–3 minutos en microondas destapando apenas el envase, o unos minutos en horno/sartén si preferís una textura más crocante.",
  },
  {
    q: "¿Qué incluye la asesoría nutricional?",
    a: "Todos nuestros menús tienen aval nutricional. Si querés ir un paso más allá, podés sumar asesoría personalizada para adaptar porciones y platos a tus objetivos (descenso de peso, ganancia muscular, celiaquía, diabetes, hipertensión, etc.). Consultanos por WhatsApp.",
  },
  {
    q: "¿A qué zonas envían?",
    a: "Hacemos envíos a domicilio en nuestra zona de reparto. Escribinos por WhatsApp con tu dirección y te confirmamos la cobertura y el día de entrega al instante.",
  },
  {
    q: "¿Tienen opciones para celíacos, diabéticos o veggies?",
    a: "Sí. En el menú de cada semana marcamos los platos aptos con etiquetas (Apto Celíacos, Apto Diabéticos, Veggie, etc.) y podés filtrarlos arriba del menú. Además hay una variante semanal alternativa.",
  },
  {
    q: "¿Cómo pago y hasta cuándo puedo pedir?",
    a: "Los pedidos se toman hasta el domingo a las 20:00 hs para la semana siguiente. Coordinamos el pago por WhatsApp al confirmar tu plan.",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="inicio" className="flex-1">
        {/* HERO */}
        <section className="relative overflow-hidden bg-carbon pt-28 pb-20 sm:pt-36 sm:pb-28">
          <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-ember/20 blur-[120px]" aria-hidden />
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            {[12, 28, 46, 63, 78, 90].map((left, i) => (
              <span key={left} className="ember" style={{ left: `${left}%`, bottom: "8%", animationDelay: `${i * 0.9}s` }} />
            ))}
          </div>
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.15fr_1fr]">
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-flame/40 bg-flame/10 px-4 py-1.5 text-sm font-medium text-cream">
                <Check className="h-4 w-4 text-flame" aria-hidden /> Con aval y posibilidad de asesoría nutricional
              </span>
              <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] text-cream sm:text-6xl">
                Solucionamos tu semana con <span className="text-fire italic">magia y sabor.</span>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-cream/75 lg:mx-0">
                Viandas caseras con aval nutricional. Menús equilibrados y macro-completos entregados directo en tu puerta.
              </p>
              <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <a href="#menu" className="rounded-full bg-ember px-7 py-3.5 font-semibold text-white shadow-xl shadow-ember/30 transition hover:bg-flame">
                  Ver Menú de la Semana
                </a>
                <a href="#planes" className="rounded-full border border-cream/25 px-7 py-3.5 font-semibold text-cream transition hover:border-flame hover:text-flame">
                  Ver Planes
                </a>
              </div>
              <dl className="mt-10 flex justify-center gap-8 text-left lg:justify-start">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-cream/50">Desde</dt>
                  <dd className="font-display text-2xl font-bold text-flame">$330<span className="text-sm text-cream/60"> /vianda</span></dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-cream/50">Envíos</dt>
                  <dd className="font-display text-2xl font-bold text-flame">2<span className="text-sm text-cream/60"> por semana</span></dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-cream/50">Entregas</dt>
                  <dd className="font-display text-2xl font-bold text-flame">10–13<span className="text-sm text-cream/60"> hs</span></dd>
                </div>
              </dl>
            </div>
            <div className="relative mx-auto w-full max-w-sm lg:max-w-md">
              <div className="absolute inset-6 rounded-full bg-flame/25 blur-3xl" aria-hidden />
              <Image
                src="/logo-caldero.png"
                alt="Logo de El Caldero: un caldero negro sobre leña con llamas"
                width={420}
                height={420}
                priority
                className="relative w-full rounded-[2.5rem]"
              />
            </div>
          </div>
        </section>

        <MenuSection />

        {/* BENEFICIOS */}
        <section className="bg-carbon py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-flame">Por qué El Caldero</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-cream sm:text-5xl">Comida balanceada con alma</h2>
            </div>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl border border-white/8 bg-carbon-2 p-6 transition hover:border-flame/40">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-ember to-flame text-white shadow-lg shadow-ember/25">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-cream">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/70">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PLANES */}
        <section id="planes" className="relative bg-carbon-2 py-20 sm:py-28">
          <div className="grain pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-flame">Planes y precios</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-cream sm:text-5xl">Elegí cómo resolver tu semana</h2>
              <p className="mt-4 text-cream/70">Precios en pesos uruguayos (UYU). Envíos incluidos.</p>
            </div>
            <div className="mt-14 grid items-stretch gap-6 md:grid-cols-2">
              {/* Semanal */}
              <div className="flex flex-col rounded-3xl bg-cream p-8 text-ink shadow-2xl shadow-black/30">
                <h3 className="font-display text-2xl font-bold">Plan Semanal</h3>
                <p className="mt-1 text-sm text-ink/60">Ideal para probar o para semanas puntuales.</p>
                <p className="mt-6 font-display text-5xl font-bold text-ember">
                  $1.750<span className="font-sans text-base font-medium text-ink/60"> / semana</span>
                </p>
                <ul className="mt-7 space-y-3 text-sm">
                  {["Incluye 5 viandas (de lunes a viernes)", "2 envíos semanales incluidos", "Menús equilibrados y macro-completos"].map((f) => (
                    <li key={f} className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-ember" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
                <a
                  href={waLink("Hola! Me interesa contratar el Plan Semanal de 5 viandas ($1.750).")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 rounded-full border-2 border-ember py-3.5 text-center font-semibold text-ember transition hover:bg-ember hover:text-white md:mt-auto"
                >
                  Pedir Plan Semanal
                </a>
              </div>
              {/* Mensual */}
              <div className="relative flex flex-col rounded-3xl bg-gradient-to-br from-ember to-[#b84a1c] p-8 text-white shadow-2xl shadow-ember/30 ring-2 ring-flame">
                <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-flame px-4 py-1 text-xs font-bold uppercase tracking-wider text-carbon shadow-lg">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden /> Mejor Valor
                </span>
                <h3 className="font-display text-2xl font-bold">Plan Mensual</h3>
                <p className="mt-1 text-sm text-white/80">Tu mes resuelto, con el mejor precio por vianda.</p>
                <p className="mt-6 font-display text-5xl font-bold">
                  $6.600<span className="font-sans text-base font-medium text-white/75"> / mes</span>
                </p>
                <p className="mt-2 inline-flex w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Ahorrás $400 frente a 4 planes semanales</p>
                <ul className="mt-7 space-y-3 text-sm">
                  {["Incluye 20 viandas (abarca 4 semanas)", "8 envíos mensuales incluidos", "Opción de asesoría nutricional", "Menús equilibrados y macro-completos"].map((f) => (
                    <li key={f} className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-white" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
                <a
                  href={waLink("Hola! Me interesa contratar el Plan Mensual de 20 viandas ($6.600).")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 rounded-full bg-carbon py-3.5 text-center font-semibold text-cream transition hover:bg-black md:mt-auto"
                >
                  Pedir Plan Mensual
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* CÓMO FUNCIONA */}
        <section id="como-funciona" className="bg-carbon py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-flame">Cómo funciona</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-cream sm:text-5xl">Simple, fresco y a tiempo</h2>
            </div>
            <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="relative rounded-2xl border border-white/8 bg-carbon-2 p-6">
                  <span className="font-display text-5xl font-bold text-flame/25">{String(i + 1).padStart(2, "0")}</span>
                  <Icon className="absolute right-6 top-7 h-6 w-6 text-flame" aria-hidden />
                  <h3 className="mt-2 font-display text-xl font-semibold text-cream">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/70">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section id="preguntas" className="bg-carbon-2 py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-flame">Preguntas frecuentes</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-cream sm:text-5xl">Todo lo que necesitás saber</h2>
            </div>
            <div className="mt-12 space-y-3">
              {faqs.map(({ q, a }) => (
                <details key={q} className="group rounded-2xl border border-white/10 bg-carbon px-5 py-1 open:border-flame/40">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 font-semibold text-cream">
                    {q}
                    <Plus className="faq-icon h-5 w-5 shrink-0 text-flame transition-transform" aria-hidden />
                  </summary>
                  <p className="pb-5 text-sm leading-relaxed text-cream/75">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="relative overflow-hidden bg-gradient-to-br from-ember to-[#a8401a] py-16">
          <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 text-center sm:px-6">
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">¿Listo para resolver tu semana?</h2>
            <p className="max-w-xl text-white/85">Escribinos y armamos tu pedido en minutos.</p>
            <a
              href={waLink("Hola! Quiero hacer un pedido de viandas.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-carbon px-7 py-3.5 font-semibold text-cream shadow-xl transition hover:bg-black"
            >
              <WhatsAppIcon className="h-5 w-5" /> Pedir por WhatsApp
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/5 bg-carbon py-12 text-sm text-cream/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 px-4 sm:px-6 md:flex-row">
          <div className="flex items-center gap-3">
            <Image src="/logo-caldero.png" alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
            <div>
              <p className="font-display text-lg font-bold text-flame">EL CALDERO</p>
              <p className="text-cream/60">de magia y sabor · Comida balanceada con alma</p>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-flame">
              <InstagramIcon className="h-4 w-4" /> {INSTAGRAM_HANDLE}
            </a>
            <a href={waLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-flame">
              <Phone className="h-4 w-4" aria-hidden /> {PHONE_DISPLAY}
            </a>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4" aria-hidden /> Uruguay
            </span>
          </div>
        </div>
        <div className="mx-auto mt-8 flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-cream/40 sm:flex-row sm:px-6">
          <p>© {2026} El Caldero · Viandas con aval nutricional</p>
          <Link href="/admin" className="hover:text-cream/70">
            Acceso Administración
          </Link>
        </div>
      </footer>

      {/* Botón flotante WhatsApp */}
      <a
        href={waLink("Hola! Quiero hacer un pedido de viandas.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribinos por WhatsApp"
        className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl shadow-black/40 transition hover:scale-105"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </>
  );
}
