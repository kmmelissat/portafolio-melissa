"use client";
import Link from "next/link";
import { useLang } from "../Providers";
import { projects } from "@/lib/content";
import { storyUi } from "@/lib/stories";

export default function NextProject({ slug }: { slug: string }) {
  const { lang } = useLang();
  const n = projects[(projects.findIndex((p) => p.slug === slug) + 1) % projects.length];
  return (
    <Link className="sNext" href={`/proyectos/${n.slug}`}>
      <span>{storyUi.next[lang]}</span><strong>{n.name}</strong><span>{n.line[lang]}</span>
    </Link>
  );
}
