import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Home from "@/components/Home";
import { exps, findExp } from "@/lib/lab";

export const dynamicParams = false;
export const generateStaticParams = () => exps.map((e) => ({ slug: e.id }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = findExp((await params).slug);
  if (!e) return {};
  return { title: `${e.title.es} · Fotos`, description: e.text.es, alternates: { canonical: `/fotos/${e.id}` } };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!findExp(slug)) notFound();
  return <Home app="lab" photo={slug} />;
}
