import type { NextConfig } from "next";

const config: NextConfig = {
  // sin optimizador de Vercel: el plan Hobby tiene cuota mensual de transformaciones y, al agotarla, las imágenes salen rotas (402).
  // Las imágenes de /public ya van recomprimidas y se sirven directo.
  images: { unoptimized: true },
  // dos layouts raíz (es/en) → 404 global propio: app/global-not-found.tsx
  experimental: { globalNotFound: true },
  // los archivos de /public/compu no llevan hash en el nombre: por defecto el navegador los revalida en cada visita (un viaje de red por archivo).
  // Un día fresco y una semana sirviéndose mientras revalida en segundo plano
  async headers() {
    return [{ source: "/compu/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }];
  },
};

export default config;
