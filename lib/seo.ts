import type { Metadata } from "next";
import type { Lang } from "@/lib/content";
import { projects } from "@/lib/content";
import { findExp } from "@/lib/lab";
import { localize } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

type Copy = { title: string; description: string };
const pages: Record<string, Record<Lang, Copy>> = {
  "/": {
    es: { title: "Melissa Solorzano | Desarrolladora Fullstack en El Salvador", description: "Portafolio de Melissa Solorzano, desarrolladora fullstack en El Salvador. Next.js, React, TypeScript, NestJS y Flutter: productos web y móviles como Propi, Boxful y Vogue El Salvador." },
    en: { title: "Melissa Solorzano | Fullstack Developer in El Salvador", description: "Portfolio of Melissa Solorzano, a fullstack developer in El Salvador. Next.js, React, TypeScript, NestJS and Flutter: web and mobile products like Propi, Boxful and Vogue El Salvador." },
  },
  "/sobre-mi": {
    es: { title: "Sobre mí", description: "Quién es Melissa Solorzano, desarrolladora fullstack en El Salvador." },
    en: { title: "About me", description: "Who Melissa Solorzano is: a fullstack developer in El Salvador." },
  },
  "/experiencia": {
    es: { title: "Experiencia", description: "Experiencia profesional de Melissa Solorzano como desarrolladora fullstack." },
    en: { title: "Experience", description: "Melissa Solorzano's professional experience as a fullstack developer." },
  },
  "/contacto": {
    es: { title: "Contacto", description: "Escríbele a Melissa Solorzano para proyectos o colaboraciones." },
    en: { title: "Contact", description: "Write to Melissa Solorzano about projects or collaborations." },
  },
  "/simple": {
    es: { title: "Melissa Solorzano, desarrolladora fullstack: proyectos, CV y contacto", description: "Desarrolladora fullstack en El Salvador. Proyectos con Next.js, React, TypeScript y NestJS como Propi y Boxful, experiencia, CV en PDF y contacto, en una página." },
    en: { title: "Melissa Solorzano, fullstack developer: projects, resume and contact", description: "Fullstack developer in El Salvador. Projects built with Next.js, React, TypeScript and NestJS like Propi and Boxful, experience, PDF resume and contact, on one page." },
  },
  "/fotos": {
    es: { title: "Fotos: experimentos con vidrio líquido", description: "Experimentos interactivos de vidrio líquido con refracción real en WebGL2." },
    en: { title: "Photos: liquid glass experiments", description: "Interactive liquid glass experiments with real refraction in WebGL2." },
  },
};

const ogLocale = { es: "es_SV", en: "en_US" } as const;

/* canonical propio + hreflang hacia la otra versión */
export const alternates = (path: string, lang: Lang): Metadata["alternates"] => ({
  canonical: localize(path, lang),
  languages: { es: localize(path, "es"), en: localize(path, "en"), "x-default": localize(path, "es") },
});

const build = (path: string, lang: Lang, { title, description }: Copy, extra: Partial<Metadata> = {}, absolute = false): Metadata => ({
  title: absolute ? { absolute: title } : title,
  description,
  alternates: alternates(path, lang),
  openGraph: { type: "website", siteName: "Melissa Solorzano", url: localize(path, lang), title, description, locale: ogLocale[lang], alternateLocale: [ogLocale[lang === "es" ? "en" : "es"]] },
  twitter: { card: "summary_large_image", title, description },
  ...extra,
});

export const pageMeta = (path: keyof typeof pages, lang: Lang) => build(path, lang, pages[path][lang], {}, path === "/" || path === "/simple");

export const findProject = (slug: string) => projects.find((p) => p.slug === slug);
export const describeProject = (p: NonNullable<ReturnType<typeof findProject>>, lang: Lang) => {
  const role = lang === "es" ? "Mi rol" : "My role", tech = lang === "es" ? "Tecnologías" : "Tech";
  const text = `${p.name}: ${p.line[lang]} ${p.context[lang]} ${role}: ${p.role[lang]}. ${tech}: ${p.stack.slice(0, 8).join(", ")}.`;
  return text.length > 300 ? `${text.slice(0, 297)}…` : text;
};
export const projectMeta = (slug: string, lang: Lang): Metadata => {
  const p = findProject(slug);
  if (!p) return {};
  const title = `${p.name}: ${p.line[lang]}`, description = describeProject(p, lang), path = `/proyectos/${p.slug}`;
  return build(path, lang, { title, description }, {
    keywords: [p.name, ...p.stack, "Melissa Solorzano", "Karla Melissa Torres Solorzano", "Melissa Torres", lang === "es" ? "caso de estudio" : "case study", lang === "es" ? "portafolio" : "portfolio"],
    openGraph: { type: "article", siteName: "Melissa Solorzano", url: localize(path, lang), title: `${title} | Melissa Solorzano`, description, locale: ogLocale[lang], alternateLocale: [ogLocale[lang === "es" ? "en" : "es"]], authors: ["Melissa Solorzano"] },
    twitter: { card: "summary_large_image", title: `${title} | Melissa Solorzano`, description },
  });
};
export const projectJsonLd = (slug: string, lang: Lang) => {
  const p = findProject(slug)!, url = `${siteUrl}${localize(`/proyectos/${p.slug}`, lang)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CreativeWork", "@id": `${url}#work`, name: p.name, headline: p.line[lang], description: describeProject(p, lang), url,
        author: { "@id": `${siteUrl}/#person` }, keywords: p.stack.join(", "), inLanguage: lang, ...(p.url ? { sameAs: [p.url] } : {}) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Melissa Solorzano", item: `${siteUrl}${localize("/", lang)}` },
        { "@type": "ListItem", position: 2, name: p.name, item: url } ] },
    ],
  };
};

export const expMeta = (id: string, lang: Lang): Metadata => {
  const e = findExp(id);
  if (!e) return {};
  return build(`/fotos/${e.id}`, lang, { title: `${e.title[lang]} · ${lang === "es" ? "Fotos" : "Photos"}`, description: e.text[lang] });
};

/* versión rápida: es la página que mejor resume el perfil, así que lleva ProfilePage + lista de proyectos */
export const simpleJsonLd = (lang: Lang) => {
  const url = `${siteUrl}${localize("/simple", lang)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ProfilePage", "@id": `${url}#page`, url, name: pages["/simple"][lang].title, description: pages["/simple"][lang].description,
        inLanguage: lang, mainEntity: { "@id": `${siteUrl}/#person` }, isPartOf: { "@id": `${siteUrl}/#website` } },
      { "@type": "ItemList", "@id": `${url}#projects`, name: lang === "es" ? "Proyectos" : "Projects",
        itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${siteUrl}${localize(`/proyectos/${p.slug}`, lang)}` })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Melissa Solorzano", item: `${siteUrl}${localize("/", lang)}` },
        { "@type": "ListItem", position: 2, name: lang === "es" ? "Versión rápida" : "Quick version", item: url } ] },
    ],
  };
};
