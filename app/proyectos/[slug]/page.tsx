import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Home from "@/components/Home";
import { projects } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

const find = (slug: string) => projects.find((p) => p.slug === slug);
const describe = (p: NonNullable<ReturnType<typeof find>>) => {
  const text = `${p.name}: ${p.line.es} ${p.context.es} Mi rol: ${p.role.es}. Tecnologías: ${p.stack.slice(0, 8).join(", ")}.`;
  return text.length > 300 ? `${text.slice(0, 297)}…` : text;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  const title = `${p.name}: ${p.line.es}`, description = describe(p), url = `/proyectos/${p.slug}`;
  return {
    title, description, keywords: [p.name, ...p.stack, "Melissa Torres", "caso de estudio", "portafolio"],
    alternates: { canonical: url },
    openGraph: { type: "article", url, title: `${title} | Melissa Torres`, description, locale: "es_SV", authors: ["Melissa Torres"] },
    twitter: { card: "summary_large_image", title: `${title} | Melissa Torres`, description },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, p = find(slug);
  if (!p) notFound();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CreativeWork", "@id": `${siteUrl}/proyectos/${p.slug}#work`, name: p.name, headline: p.line.es, description: describe(p), url: `${siteUrl}/proyectos/${p.slug}`,
        author: { "@id": `${siteUrl}/#person` }, keywords: p.stack.join(", "), inLanguage: "es", ...(p.url ? { sameAs: [p.url] } : {}) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Melissa Torres", item: siteUrl },
        { "@type": "ListItem", position: 2, name: p.name, item: `${siteUrl}/proyectos/${p.slug}` } ] },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Home slug={p.slug} />
    </>
  );
}
