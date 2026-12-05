"use client";
import { useLang } from "./Providers";
import Media from "./Media";
import { ui, pillars } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export default function About({ portrait }: { portrait: Shot }) {
  const { lang } = useLang();
  return (
    <main className="page">
      <h1>{ui.aboutTitle[lang]}</h1>
      <div className="about">
        <p className="panel lead">{ui.aboutText[lang]}</p>
        <figure className="panel"><Media shot={portrait} alt="Melissa Torres" /></figure>
      </div>
      <div className="trio">{pillars.map((p) => <div className="panel" key={p.title.es}><h2>{p.title[lang]}</h2><p>{p.text[lang]}</p></div>)}</div>
    </main>
  );
}
