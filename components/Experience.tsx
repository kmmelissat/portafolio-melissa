"use client";
import { useLang } from "./Providers";
import { ui, path, tools } from "@/lib/content";

export default function Experience() {
  const { lang } = useLang();
  return (
    <main className="page">
      <h1>{ui.cvTitle[lang]}</h1>
      <ol className="timeline">{path.map((s) => <li className="panel" key={s.what}><p>{s.when[lang]}</p><div><h2>{s.what}</h2><p>{s.detail[lang]}</p></div></li>)}</ol>
      <h2 className="toolsTitle">{ui.tools[lang]}</h2>
      <ul className="chips">{tools.map((x) => <li key={x}>{x}</li>)}</ul>
      <div className="actionsRow"><button className="pill" onClick={() => window.print()}>{ui.print[lang]}</button></div>
    </main>
  );
}
