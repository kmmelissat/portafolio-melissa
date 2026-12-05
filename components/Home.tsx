"use client";
import { useLang } from "./Providers";
import HomeHero from "./hero/HomeHero";
import ProjectRow from "./ProjectRow";
import { ui, projects } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export default function Home({ shots }: { shots: Shot[][] }) {
  const { lang } = useLang();
  return (
    <main>
      <HomeHero />
      <section className="work" id="proyectos">
        <h2>{ui.work[lang]}</h2>
        {projects.map((p, i) => <ProjectRow key={p.slug} slug={p.slug} shots={shots[i]} />)}
      </section>
    </main>
  );
}
