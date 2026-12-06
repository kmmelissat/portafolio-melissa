"use client";
/* Experiencia: pases tipo Apple Wallet + cifras que cuentan. Herramientas: íconos con física que se pueden lanzar */
import { useEffect, useRef, useState } from "react";
import { useLang } from "../Providers";
import { ui, path, toolbox } from "@/lib/content";
import { Icon } from "./icons";
import Toybox from "./Toybox";
import "./experience.css";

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

/* el brillo y la inclinación del pase siguen al puntero */
const tilt = (e: React.PointerEvent<HTMLElement>) => {
  const el = e.currentTarget, b = el.getBoundingClientRect();
  el.style.setProperty("--x", String((e.clientX - b.left) / b.width - 0.5)); el.style.setProperty("--y", String((e.clientY - b.top) / b.height - 0.5));
};
const level = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty("--x", "0"); e.currentTarget.style.setProperty("--y", "0"); };

export default function Experience({ go }: { go: (id: string) => void }) {
  const { lang } = useLang();
  const [view, setView] = useState<"path" | "tools">("path");
  const [id, setId] = useState<string>(path[0].id);
  const job = path.find((p) => p.id === id)!;
  const total = toolbox.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="pv xp" style={{ "--c": job.color } as React.CSSProperties}>
      <div className="xpSwitch" role="group">
        <button aria-pressed={view === "path"} onClick={() => setView("path")}>{ui.cvTitle[lang]}</button>
        <button aria-pressed={view === "tools"} onClick={() => setView("tools")}>{ui.tools[lang]} <small>{total}</small></button>
      </div>

      {view === "tools" ? <Toybox go={go} /> : <div className="xpScroll">
        <h1>{ui.cvHead[lang]} <em>{ui.cvHeadAccent[lang]}</em></h1>

        <div className="xpWallet">
          {path.map((p, i) => (
            <button key={p.id} className="xpPass" aria-pressed={p.id === id} onClick={() => setId(p.id)} onPointerMove={tilt} onPointerLeave={level} style={{ "--p": p.color, "--i": i } as React.CSSProperties}>
              <span className="xpLogo" aria-hidden>{p.project ? <Icon id={p.project} /> : "🎓"}</span>
              <small>{p.when[lang]}</small>
              <strong>{p.what}</strong>
              <span>{p.role[lang]}</span>
            </button>
          ))}
        </div>

        <div className="xpDetail" key={`${id}${lang}`}>
          <p className="xpLead">{job.detail[lang]}</p>
          <ul className="xpStats">{job.stats.map((s, i) => <li key={s.label.es} style={{ "--i": i } as React.CSSProperties}><strong><Count text={s.value[lang]} /></strong><span>{s.label[lang]}</span></li>)}</ul>
          <ul className="xpNotes">{job.did.map((d, i) => <li key={d.es} style={{ "--i": i } as React.CSSProperties}><i aria-hidden>{["✦", "♡", "✿", "★", "☻"][i % 5]}</i>{d[lang]}</li>)}</ul>
          {job.stack.length > 0 && <div className="xpRibbon" aria-label={job.stack.join(", ")}><div aria-hidden>{[0, 1].map((k) => <span key={k}>{[...job.stack, ...(job.stack.length < 8 ? job.stack : [])].map((s, i) => <b key={i}>{s}</b>)}</span>)}</div></div>}
          {job.project && <button className="xpGo" onClick={() => go(job.project!)}>{ui.openCase[lang]} <span aria-hidden>→</span></button>}
        </div>
      </div>}
    </div>
  );
}
