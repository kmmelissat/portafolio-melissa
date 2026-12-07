import type { Lang } from "@/lib/content";

/* Español vive en la raíz (/proyectos/x) e inglés bajo /en (/en/proyectos/x) */
export const isEn = (path: string) => path === "/en" || path.startsWith("/en/");
export const stripLang = (path: string) => (isEn(path) ? path.slice(3) || "/" : path);
export const localize = (path: string, lang: Lang) => {
  const base = stripLang(path);
  return lang === "en" ? (base === "/" ? "/en" : `/en${base}`) : base;
};
