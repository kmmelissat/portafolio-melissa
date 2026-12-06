"use client";
/* Experiencia y Herramientas como una app de macOS: barra lateral, detalle y una rejilla de herramientas */
import { useEffect, useRef, useState } from "react";
import { useLang } from "../Providers";
import { ui, path, toolbox, projects } from "@/lib/content";
import { Icon } from "./icons";
import "./experience.css";

/* proyectos cuyo stack incluye la herramienta (admite versiones, "React 19", y alias, "GCP") */
const usedIn = (names: string[]) => projects.filter((p) => p.stack.some((s) => names.some((n) => s === n || s.replace(/ \d+$/, "") === n)));

export default function Experience({ go }: { go: (id: string) => void }) {
  const { lang } = useLang();
  const [tab, setTab] = useState<string>(path[0].id);
  const [tool, setTool] = useState<string | null>(null);
  const main = useRef<HTMLDivElement>(null);
  useEffect(() => { main.current!.scrollTop = 0; }, [tab]);

  const job = path.find((p) => p.id === tab);
  const all = toolbox.flatMap((g) => g.items);
  const picked = all.find((x) => x.name === tool);
  const where = picked ? usedIn([picked.name, ...(picked.alias ?? [])]) : [];
  const side = (id: string, title: string, sub: string, color: string) => (
    <button key={id} aria-current={tab === id} onClick={() => setTab(id)}>
      <i style={{ background: color }} aria-hidden>{title[0]}</i>
      <span><strong>{title}</strong><small>{sub}</small></span>
    </button>
  );

  return (
    <div className="pv xp">
      <nav aria-label={ui.cvTitle[lang]}>
        <h2>{ui.cvTitle[lang]}</h2>
        {path.map((p) => side(p.id, p.what, p.when[lang], p.color))}
        <h2>{ui.tools[lang]}</h2>
        {side("tools", ui.tools[lang], `${all.length} ${ui.inTotal[lang]}`, "#1c1c1e")}
      </nav>

      <div className="xpMain" ref={main}>
        {job ? <section key={job.id}>
          <div className="xpHead" style={{ "--c": job.color } as React.CSSProperties}>
            <p>{job.when[lang]}</p>
            <h1>{job.what}</h1>
            <p><strong>{job.role[lang]}</strong></p>
            <p>{job.detail[lang]}</p>
          </div>
          <ul className="xpStats">{job.stats.map((s) => <li key={s.label.es}><strong style={{ color: job.color }}>{s.value[lang]}</strong><span>{s.label[lang]}</span></li>)}</ul>
          <h3>{ui.did[lang]}</h3>
          <ul className="xpList">{job.did.map((d) => <li key={d.es}>{d[lang]}</li>)}</ul>
          {job.stack.length > 0 && <><h3>{ui.stack[lang]}</h3><ul className="xpChips">{job.stack.map((s) => <li key={s}>{s}</li>)}</ul></>}
          {job.project && <button className="xpGo" onClick={() => go(job.project!)}><b aria-hidden><Icon id={job.project} /></b>{ui.openCase[lang]} ›</button>}
        </section> : <section key="tools">
          <h1>{ui.tools[lang]}</h1>
          <p className="xpHint" aria-live="polite">{!picked ? ui.pickTool[lang] : <><strong>{picked.name}</strong>{where.length ? <> · {ui.usedIn[lang]} {where.map((p) => <button key={p.slug} onClick={() => go(p.slug)}>{p.name}</button>)}</> : <> · {ui.inStack[lang]}</>}</>}</p>
          {toolbox.map((g) => <div key={g.name.es}>
            <h3>{g.name[lang]}</h3>
            <div className="xpTools">{g.items.map((x) => (
              <button key={x.name} aria-pressed={tool === x.name} onClick={() => setTool(tool === x.name ? null : x.name)}>
                <i style={{ background: x.bg, color: x.ink ?? "#fff" }} aria-hidden>{x.mark}</i><span>{x.name}</span>
              </button>
            ))}</div>
          </div>)}
        </section>}
      </div>
    </div>
  );
}
