import { notFound } from "next/navigation";
import Home from "@/components/Home";
import { projects } from "@/lib/content";
import { findProject, projectJsonLd, projectMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return projectMeta((await params).slug, "en");
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!findProject(slug)) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd(slug, "en")).replace(/</g, "\\u003c") }} />
      <Home slug={slug} lang="en" />
    </>
  );
}
