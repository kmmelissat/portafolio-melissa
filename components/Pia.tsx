"use client";
import Link from "next/link";
import { useLang } from "./Providers";
import Media from "./Media";
import DemoFrame from "./DemoFrame";
import { shotLabel } from "./ProjectRow";
import { ui, pia, piaUi } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export default function Pia({ shots, demo }: { shots: Shot[]; demo: string | null }) {
  const { lang } = useLang();
  return (
    <main className="case">
      <Link className="back" href="/proyectos/propi"><span aria-hidden>←</span> {piaUi.back[lang]}</Link>
      <header><p className="muted">Propi · {pia.name}</p><h1>{pia.line[lang]}</h1></header>
      <figure className="panel big"><Media shot={shots[0]} alt={`${pia.name}, ${shotLabel(0, lang)}`} /></figure>
      <section><h2>{ui.context[lang]}</h2><div><p>{pia.context[lang]}</p></div></section>
      {pia.role[lang] && <section><h2>{ui.myRole[lang]}</h2><div><p>{pia.role[lang]}</p></div></section>}
      <section><h2>{piaUi.modules[lang]}</h2><div><ul className="chips">{pia.modules.map((m) => <li key={m.es}>{m[lang]}</li>)}</ul></div></section>
      <section className="screens"><h2>{piaUi.demo[lang]}</h2><div><p className="muted">{piaUi.sample[lang]}</p><DemoFrame src={demo} file="public/demos/pia.html" title="Pia · demo" /></div></section>
      <section className="screens"><h2>{ui.screens[lang]}</h2><div>{shots.slice(1).map((s, k) => <figure className="panel big" key={s.id}><Media shot={s} alt={`${pia.name}, ${shotLabel(k + 1, lang)}`} /></figure>)}</div></section>
    </main>
  );
}
