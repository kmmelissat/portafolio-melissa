"use client";
import { useLang } from "./Providers";
import Hero from "./Hero";
import ProjectRow from "./ProjectRow";
import { ui, projects } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export default function Home({ floating, shots }: { floating: Shot[]; shots: Shot[][] }) {
  const { lang } = useLang();
  return (
    <main>
      <Hero shots={floating} />
      <section className="work" id="proyectos">
        <h2>{ui.work[lang]}</h2>
        {projects.map((p, i) => <ProjectRow key={p.slug} slug={p.slug} shots={shots[i]} />)}
      </section>
    </main>
  );
}
