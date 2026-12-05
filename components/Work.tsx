"use client";
import { useLang } from "./Providers";
import ProjectRow from "./ProjectRow";
import { ui, projects } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export default function Work({ shots }: { shots: Shot[][] }) {
  const { lang } = useLang();
  return (
    <main className="page">
      <h1>{ui.work[lang]}</h1>
      {projects.map((p, i) => <ProjectRow key={p.slug} slug={p.slug} shots={shots[i]} />)}
    </main>
  );
}
