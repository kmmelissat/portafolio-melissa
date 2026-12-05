"use client";
import Link from "next/link";
import { useLang } from "./Providers";
import Media from "./Media";
import { shotLabel } from "./ProjectRow";
import { ui, home, projects, cases } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export default function Case({ slug, shots }: { slug: string; shots: Shot[] }) {
  const { lang } = useLang();
  const p = projects.find((x) => x.slug === slug)!;
  const c = cases[slug];
  const pending = <p className="pending">{home.pending[lang]}</p>;
  return (
    <main className="case">
      <Link className="back" href="/#proyectos"><span aria-hidden>←</span> {home.back[lang]}</Link>
      <header>
        <p className="muted">{p.name} · {p.year}</p>
        <h1>{p.line[lang]}</h1>
        <p className="muted summary">{p.desc[lang]}</p>
      </header>
      <figure className="panel big"><Media shot={shots[0]} alt={`${p.name}, ${shotLabel(0, lang)}`} /></figure>
      <section><h2>{home.problem[lang]}</h2><div>{c?.problem[lang] ? <p>{c.problem[lang]}</p> : pending}</div></section>
      <section><h2>{home.myRole[lang]}</h2><div><p>{p.role[lang]}</p><ul>{p.did.map((d) => <li key={d.es}>{d[lang]}</li>)}</ul><p className="muted">{ui.stack[lang]}: {p.stack.join(", ")}</p></div></section>
      <section><h2>{home.decisions[lang]}</h2><div>{c?.decisions.length ? <ol>{c.decisions.map((d) => <li key={d.es}>{d[lang]}</li>)}</ol> : pending}</div></section>
      <section className="screens"><h2>{home.screens[lang]}</h2><div>{shots.slice(1).map((s, i) => <figure className="panel big" key={s.id}><Media shot={s} alt={`${p.name}, ${shotLabel(i + 1, lang)}`} /></figure>)}</div></section>
    </main>
  );
}
