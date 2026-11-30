import type { NextConfig } from "next";

// Todo el contenido dinámico (menú, admin) se carga en el navegador desde Supabase,
// así que el sitio se exporta como estático y Netlify lo sirve sin funciones.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
