import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap" });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://elcaldero-viandas.netlify.app"),
  title: "El Caldero · Viandas con aval nutricional | de magia y sabor",
  description:
    "Viandas caseras con aval nutricional en Uruguay. Menús equilibrados y macro-completos, plan semanal y mensual con entregas a domicilio. @elcaldero_viandas",
  openGraph: {
    title: "El Caldero · de magia y sabor",
    description: "Viandas caseras con aval nutricional. Menús equilibrados y macro-completos entregados en tu puerta.",
    images: ["/logo-caldero.png"],
    locale: "es_UY",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#1a1412" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-UY" className={`${fraunces.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
