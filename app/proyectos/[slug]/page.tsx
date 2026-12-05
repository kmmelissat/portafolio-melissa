import { notFound } from "next/navigation";
import { projects } from "@/lib/content";
import Story from "./Story";

export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!projects.some((p) => p.slug === slug)) notFound();
  return <Story slug={slug} />;
}
