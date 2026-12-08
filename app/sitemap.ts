import type { MetadataRoute } from "next";
import { projects } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { exps } from "@/lib/lab";
import { localize } from "@/lib/i18n";

type Freq = MetadataRoute.Sitemap[number]["changeFrequency"];

/* cada ruta sale en español y en inglés, y cada una apunta a la otra con hreflang */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes: [string, Freq, number][] = [
    ["/", "monthly", 1],
    ...projects.map((p): [string, Freq, number] => [`/proyectos/${p.slug}`, "monthly", 0.8]),
    ...["/sobre-mi", "/experiencia", "/contacto", "/simple"].map((r): [string, Freq, number] => [r, "monthly", 0.7]),
    ["/fotos", "monthly", 0.6],
    ...exps.map((e): [string, Freq, number] => [`/fotos/${e.id}`, "monthly", 0.5]),
  ];
  const abs = (path: string, lang: "es" | "en") => `${siteUrl}${localize(path, lang) === "/" ? "" : localize(path, lang)}`;
  return routes.flatMap(([path, changeFrequency, priority]) => (["es", "en"] as const).map((lang) => ({
    url: abs(path, lang), lastModified: now, changeFrequency, priority,
    alternates: { languages: { es: abs(path, "es"), en: abs(path, "en") } },
  })));
}
