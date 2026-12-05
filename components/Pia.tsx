"use client";
import Link from "next/link";
import { useLang } from "./Providers";
import Viewer from "./Viewer";
import { ui, pia, piaUi } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export default function Pia({ shots }: { shots: Shot[] }) {
  const { lang } = useLang();
  return (
    <main className="case">
      <Link className="back" href="/proyectos/propi"><span aria-hidden>←</span> {piaUi.back[lang]}</Link>
      <header><p className="muted">Propi · {pia.name}</p><h1>{pia.line[lang]}</h1></header>
      <Viewer name={pia.name} shots={shots} labels={pia.screens.map((x) => x.label)} />
      <p className="muted">{piaUi.sample[lang]}</p>
      <section><h2>{ui.context[lang]}</h2><div><p>{pia.context[lang]}</p></div></section>
      <section><h2>{ui.myRole[lang]}</h2><div><p>{pia.role[lang]}</p></div></section>
      <section><h2>{piaUi.modules[lang]}</h2><div><ul className="chips">{pia.modules.map((m) => <li key={m.es}>{m[lang]}</li>)}</ul></div></section>
    </main>
  );
}
