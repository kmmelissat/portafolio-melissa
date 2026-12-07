import type { MetadataRoute } from "next";
import { projects } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { exps } from "@/lib/lab";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteUrl, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({ url: `${siteUrl}/proyectos/${p.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...["sobre-mi", "experiencia", "contacto"].map((r) => ({ url: `${siteUrl}/${r}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${siteUrl}/fotos`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    ...exps.map((e) => ({ url: `${siteUrl}/fotos/${e.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
