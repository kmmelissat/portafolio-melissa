import { notFound } from "next/navigation";
import Home from "@/components/Home";
import { exps, findExp } from "@/lib/lab";
import { expMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => exps.map((e) => ({ slug: e.id }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return expMeta((await params).slug, "en");
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!findExp(slug)) notFound();
  return <Home app="lab" photo={slug} lang="en" />;
}
