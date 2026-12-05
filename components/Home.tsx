"use client";
import { useLang } from "./Providers";
import Hero from "./Hero";
import ProjectRow from "./ProjectRow";
import { ui, projects } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export default function Home({ floating, first }: { floating: Shot[]; first: Shot[] }) {
  const { lang } = useLang();
  return (
    <main>
      <Hero shots={floating} />
      <section className="work" id="proyectos">
        <h2>{ui.work[lang]}</h2>
        <ProjectRow slug={projects[0].slug} shots={first} />
      </section>
    </main>
  );
}
