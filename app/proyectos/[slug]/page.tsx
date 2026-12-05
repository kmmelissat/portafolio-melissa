import { notFound } from "next/navigation";
import Case from "@/components/Case";
import { projects } from "@/lib/content";
import { getShots } from "@/lib/shots";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!projects.some((p) => p.slug === slug)) notFound();
  return <Case slug={slug} shots={getShots(slug)} />;
}
