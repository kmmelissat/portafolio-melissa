import { notFound } from "next/navigation";
import Case from "@/components/Case";
import { projects } from "@/lib/content";
import { getShots } from "@/lib/shots";

// Por ahora solo el primer caso; los demás se suman tras la aprobación
const ready = projects.slice(0, 1);
export const dynamicParams = false;
export const generateStaticParams = () => ready.map((p) => ({ slug: p.slug }));

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!ready.some((p) => p.slug === slug)) notFound();
  return <Case slug={slug} shots={getShots(slug)} />;
}
