"use client";
import Link from "next/link";
import { useLang } from "../Providers";
import Viewer from "../Viewer";
import { ui, pia, piaUi } from "@/lib/content";
import { storyUi } from "@/lib/stories";
import type { Shot } from "@/lib/shots";

export default function PiaBlock({ shots }: { shots: Shot[] }) {
  const { lang } = useLang();
  return (
    <section className="piaBlock">
      <div className="piaHead">
        <p className="kicker">{piaUi.featured[lang]} · {pia.name}</p>
        <h2>{pia.line[lang]}</h2>
        <p>{pia.context[lang]}</p>
        <ul className="piaMods">{pia.modules.map((m) => <li key={m.es}>{m[lang]}</li>)}</ul>
        <p className="piaRole">{ui.myRole[lang]}: <strong>{pia.role[lang]}</strong></p>
        <Link className="pill piaOpen" href="/proyectos/propi/pia">{storyUi.piaOpen[lang]} <span aria-hidden>→</span></Link>
      </div>
      <div className="piaShots">
        <Viewer name={pia.name} shots={shots} labels={pia.screens.map((x) => x.label)} />
        <p>{piaUi.sample[lang]}</p>
      </div>
    </section>
  );
}
