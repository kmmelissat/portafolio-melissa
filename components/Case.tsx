"use client";
import Link from "next/link";
import { useLang } from "./Providers";
import Media from "./Media";
import { shotLabel } from "./ProjectRow";
import { ui, projects, pia, piaUi } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export default function Case({ slug, shots }: { slug: string; shots: Shot[] }) {
  const { lang } = useLang();
  const i = projects.findIndex((x) => x.slug === slug), p = projects[i], n = projects[(i + 1) % projects.length];
  return (
    <main className="case">
      <Link className="back" href="/proyectos"><span aria-hidden>←</span> {ui.back[lang]}</Link>
      <header>
        <p className="muted">{p.name} · {p.period[lang]}</p>
        <h1>{p.line[lang]}</h1>
        {p.url && <div className="extLinks"><a className="pill" href={p.url} target="_blank" rel="noreferrer">{ui.visit[lang]} <span aria-hidden>↗</span></a></div>}
      </header>
      <figure className="panel big"><Media shot={shots[0]} alt={`${p.name}, ${shotLabel(0, lang)}`} /></figure>
      <section><h2>{ui.context[lang]}</h2><div><p>{p.context[lang]}</p></div></section>
      <section><h2>{ui.myRole[lang]}</h2><div><p>{p.role[lang]}</p>{p.did.length > 0 && <ul>{p.did.map((d) => <li key={d.es}>{d[lang]}</li>)}</ul>}<p className="muted">{ui.stack[lang]}: {p.stack.join(", ")}</p></div></section>
      {p.detail && <section><h2>{ui.detail[lang]}</h2><div><p>{p.detail[lang]}</p></div></section>}
      {p.slug === "propi" && <Link className="panel nextCase" href="/proyectos/propi/pia"><span className="muted">{piaUi.featured[lang]} · {pia.name}</span><strong>{pia.line[lang]}</strong><span className="muted">{pia.context[lang]}</span></Link>}
      {p.decisions.length > 0 && <section><h2>{ui.decisions[lang]}</h2><div><ul>{p.decisions.map((d) => <li key={d.es}>{d[lang]}</li>)}</ul></div></section>}
      <section className="screens"><h2>{ui.screens[lang]}</h2><div>{shots.slice(1).map((s, k) => <figure className="panel big" key={s.id}><Media shot={s} alt={`${p.name}, ${shotLabel(k + 1, lang)}`} /></figure>)}</div></section>
      <Link className="panel nextCase" href={`/proyectos/${n.slug}`}><span className="muted">{ui.next[lang]}</span><strong>{n.name}</strong></Link>
    </main>
  );
}
