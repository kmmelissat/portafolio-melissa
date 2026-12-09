"use client";
/* Experiencia: app Notas. Herramientas: íconos con física que se pueden lanzar */
import { useEffect, useState } from "react";
import { track } from "@/lib/track";
import { useLang } from "../Providers";
import { ui, path, toolbox, projects, pia } from "@/lib/content";
import { Icon } from "./icons";
import dynamic from "next/dynamic";
const Toybox = dynamic(() => import("./Toybox"));
import "./experience.css";
import Img from "@/components/Img";

/* anima el primer número del texto: "6,500+" cuenta de 0 a 6,500 */
function Count({ text }: { text: string }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    const hit = text.match(/\d[\d,.]*(?=\D*$)/);
    if (!hit || text.includes("→") && !text.includes("%") || matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(text);
    const raw = hit[0], end = Number(raw.replace(/,/g, "")), decimals = raw.split(".")[1]?.length ?? 0;
    let frame = 0; const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1300)), v = end * (1 - Math.pow(1 - t, 3));
      setShown(t === 1 ? text : text.replace(raw, v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [text]);
  return <>{shown}</>;
}

/* Experiencia como la app Notas de macOS: carpetas, lista de notas y la nota abierta */
const preview = (s: string) => s.split(/[.:]/)[0];
const usedIn = (names: string[]) => projects.filter((p) => p.stack.some((s) => names.some((n) => s === n || s.replace(/ \d+$/, "") === n)));

type Folder = "cv" | "tools";

export default function Experience({ go }: { go: (id: string) => void }) {
  const { lang } = useLang();
  const es = lang === "es";
  const [folder, setFolder] = useState<Folder>("cv");
  const [id, setId] = useState<string>(path[0].id);
  const job = path.find((p) => p.id === id);
  const group = toolbox.find((g) => g.name.es === id);
  const pick = (f: Folder) => { track("experiencia", { carpeta: f }); setFolder(f); setId(f === "cv" ? path[0].id : toolbox[0].name.es); };
  const open = (x: string) => { track("experiencia", { item: x }); setId(x); };

  const work = path.filter((p) => p.project), study = path.filter((p) => !p.project);
  const Item = ({ k, title, date, text }: { k: string; title: string; date: string; text: string }) => (
    <button className="nItem" aria-pressed={k === id} onClick={() => open(k)}><strong>{title}</strong><span><em>{date}</em> {text}</span></button>
  );

  return (
    <div className="pv xp">
      <aside className="nSide">
        <small>iCloud</small>
        <button className="nFolder" aria-pressed={folder === "cv"} onClick={() => pick("cv")}><i aria-hidden>▤</i>{ui.cvTitle[lang]}<em>{path.length}</em></button>
        <button className="nFolder" aria-pressed={folder === "tools"} onClick={() => pick("tools")}><i aria-hidden>▤</i>{ui.tools[lang]}<em>{toolbox.length + 1}</em></button>
        <small>{es ? "Etiquetas" : "Tags"}</small>
        <p className="nTagCloud">{["#fullstack", "#frontend", "#producto", "#datos"].map((t) => <span key={t}>{t}</span>)}</p>
      </aside>

      <nav className="nList">
        <p className="nMobile">{(["cv", "tools"] as Folder[]).map((f) => <button key={f} aria-pressed={folder === f} onClick={() => pick(f)}>{f === "cv" ? ui.cvTitle[lang] : ui.tools[lang]}</button>)}</p>
        <p className="nSearch">⌕ {es ? "Buscar" : "Search"}</p>
        {folder === "cv" ? <>
          <small>{es ? "Trabajo a tiempo completo" : "Full-time work"}</small>
          {work.map((p) => <Item key={p.id} k={p.id} title={p.what} date={p.when[lang].replace(/^\D+ /, "")} text={preview(p.detail[lang])} />)}
          <small>{es ? "Estudios" : "Studies"}</small>
          {study.map((p) => <Item key={p.id} k={p.id} title={p.what} date={p.when[lang]} text={preview(p.detail[lang])} />)}
        </> : <>
          <small>{es ? "Por área" : "By area"}</small>
          {toolbox.map((g) => <Item key={g.name.es} k={g.name.es} title={g.name[lang]} date={`${g.items.length}`} text={g.items.map((x) => x.name).join(", ")} />)}
          <small>{es ? "Para jugar" : "For fun"}</small>
          <Item k="toys" title={es ? "Caja de juguetes" : "Toy box"} date="✦" text={ui.pickTool[lang]} />
        </>}
      </nav>

      <main className="nMain">
        <div className="nBar" aria-hidden><i>✎</i><i>Aa</i><i>☑</i><i>▦</i><i>⌁</i><span>⇪</span></div>
        {id === "toys" ? <div className="nTools"><Toybox go={go} /></div>
        : group ? <article className="nNote" key={`${id}${lang}`}>
          <time>{group.items.length} {es ? "herramientas" : "tools"}</time>
          <h1>{group.name[lang]}</h1>
          <table className="nTable nStack"><thead><tr><th>{es ? "Herramienta" : "Tool"}</th><th>{es ? "Dónde la usé" : "Where I used it"}</th></tr></thead><tbody>{group.items.map((x) => {
            const where = usedIn([x.name, ...(x.alias ?? [])]);
            return <tr key={x.name}>
              <th><b className="nIco" style={{ background: x.bg, color: x.ink ?? "#fff" }}>{x.logo ? <Img src={`/compu/tools/${x.logo}.svg`} alt="" /> : x.mark}</b>{x.name}</th>
              <td>{where.length ? where.map((p) => <button key={p.slug} onClick={() => go(p.slug)}>{p.name}</button>) : <span>{ui.inStack[lang]}</span>}</td>
            </tr>;
          })}</tbody></table>
        </article>
        : job && <JobNote job={job} go={go} />}
      </main>
    </div>
  );
}

function JobNote({ job, go }: { job: (typeof path)[number]; go: (id: string) => void }) {
  const { lang } = useLang();
  const es = lang === "es";
  const p = projects.find((x) => x.slug === job.project);
  const full = p && p.did.length > job.did.length + 2;
  return (
    <article className="nNote" key={`${job.id}${lang}`} style={{ "--c": job.color } as React.CSSProperties}>
      <time>{job.when[lang]}</time>
      <h1><span className="nLogo" aria-hidden>{job.project ? <Icon id={job.project} /> : "🎓"}</span>{job.what}</h1>
      <p className="nRole">{job.role[lang]}{p && <> · {es ? "tiempo completo" : "full time"}</>}</p>
      <p>{p ? p.context[lang] : job.detail[lang]}</p>

      <table className="nTable"><tbody>{job.stats.map((s) => <tr key={s.label.es}><th><Count text={s.value[lang]} /></th><td>{s.label[lang]}</td></tr>)}</tbody></table>

      <h2>{job.project ? (es ? "Lo que construí" : "What I built") : (es ? "Además" : "Also")}</h2>
      <ul className="nCheck">{(full ? p!.did : job.did).map((d, i) => {
        const [head, ...rest] = d[lang].split(": ");
        return <li key={d.es} style={{ "--i": i } as React.CSSProperties}><i aria-hidden>✓</i><span>{rest.length ? <><strong>{head}:</strong> {rest.join(": ")}</> : head}</span></li>;
      })}</ul>

      {job.id === "propi" && <>
        <h2>{es ? "También en Propi" : "Also at Propi"}: {pia.name}</h2>
        <p>{pia.context[lang]} {pia.line[lang]} {ui.myRole[lang]}: <strong>{pia.role[lang]}</strong>.</p>
        <p className="nMods">{pia.modules.map((m) => <span key={m.es}>{m[lang]}</span>)}</p>
      </>}

      {job.stack.length > 0 && <><h2>Stack</h2><p className="nTags">{job.stack.map((s) => <span key={s}>#{s.replace(/[^\w]/g, "")}</span>)}</p></>}
      {job.project && <button className="nLink" onClick={() => { track("proyecto-desde-experiencia", { slug: job.project! }); go(job.project!); }}>{ui.openCase[lang]} →</button>}
    </article>
  );
}
