import type { NextConfig } from "next";

const config: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // dos layouts raíz (es/en) → 404 global propio: app/global-not-found.tsx
  experimental: { globalNotFound: true },
};

export default config;
