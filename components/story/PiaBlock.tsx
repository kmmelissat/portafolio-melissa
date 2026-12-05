"use client";
import Link from "next/link";
import { useLang } from "../Providers";
import DemoFrame from "../DemoFrame";
import Pending from "./Pending";
import { pia, piaUi } from "@/lib/content";
import { storyUi } from "@/lib/stories";

export default function PiaBlock({ demo }: { demo: string | null }) {
  const { lang } = useLang();
  return (
    <section className="piaBlock">
      <div className="piaHead">
        <p className="kicker">{piaUi.featured[lang]} · {pia.name}</p>
        <h2>{pia.line[lang]}</h2>
        <p>{pia.context[lang]}</p>
        <ul className="piaMods">{pia.modules.map((m) => <li key={m.es}>{m[lang]}</li>)}</ul>
        {pia.role[lang] ? <p>{pia.role[lang]}</p> : <Pending>{storyUi.piaRole}</Pending>}
        <Link className="pill piaOpen" href="/proyectos/propi/pia">{storyUi.piaOpen[lang]} <span aria-hidden>→</span></Link>
      </div>
      <div className="piaDemo">
        <p>{piaUi.sample[lang]}</p>
        <DemoFrame src={demo} file="public/demos/pia.html" title="Pia · demo" />
        {!demo && <Pending>{storyUi.piaDemo}</Pending>}
      </div>
    </section>
  );
}
