"use client";
/* Álbum "Detalles": microinteracciones (reglas de Emil Kowalski) mostradas como un archivo de diseño:
   lienzo con puntos, dos frames ("Antes" y "Después"), selección azul con medidas en píxeles
   y un inspector con los valores reales y la curva de animación. */
import { useLayoutEffect, useRef, useState } from "react";
import "./detalles.css";

type Lang = "es" | "en";
const t = (lang: Lang, es: string, en: string) => (lang === "es" ? es : en);
const SLOW = 5;
type Curve = [number, number, number, number] | null; /* null = salta sin animación */
type Spec = { rows: [string, string][]; curve: Curve; curveName: string; ms: number };
type Act = () => void;

/* selección estilo editor: borde azul, cuatro manijas y la medida debajo */
function Sel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null), [size, setSize] = useState("");
  useLayoutEffect(() => {
    const el = ref.current!.firstElementChild as HTMLElement | null; if (!el) return;
    const ro = new ResizeObserver(() => setSize(`${Math.round(el.offsetWidth)} × ${Math.round(el.offsetHeight)}`)); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return <span className={`fg-el ${className}`} ref={ref}>{children}<span className="fg-sel" aria-hidden><i /><i /><i /><i /><em>{size}</em></span></span>;
}

function Bezier({ curve, ms, ping }: { curve: Curve; ms: number; ping: number }) {
  const d = curve ? `M0,100 C${curve[0] * 100},${100 - curve[1] * 100} ${curve[2] * 100},${100 - curve[3] * 100} 100,0` : "M0,100 L100,100 L100,0";
  return (
    <svg className="fg-curve" viewBox="-6 -6 112 112" aria-hidden>
      <path className="fg-grid" d="M0,0H100V100H0Z M50,0V100 M0,50H100" />
      {curve && <><line x1="0" y1="100" x2={curve[0] * 100} y2={100 - curve[1] * 100} /><line x1="100" y1="0" x2={curve[2] * 100} y2={100 - curve[3] * 100} />
        <circle className="fg-h" cx={curve[0] * 100} cy={100 - curve[1] * 100} r="3" /><circle className="fg-h" cx={curve[2] * 100} cy={100 - curve[3] * 100} r="3" /></>}
      <path className="fg-path" d={d} />
      {ping > 0 && <circle key={ping} className="fg-dot" r="4" style={{ offsetPath: `path("${d}")`, animationDuration: `${Math.max(ms, 60)}ms`, animationTimingFunction: curve ? "linear" : "steps(1, end)" } as React.CSSProperties} />}
    </svg>
  );
}

function Canvas({ lang, specs, demo }: { lang: Lang; specs: [Spec, Spec]; demo: (raw: boolean, k: number, act: Act) => React.ReactNode }) {
  const [sel, setSel] = useState(1), [slow, setSlow] = useState(false), [ping, setPing] = useState(0), k = slow ? SLOW : 1;
  const spec = specs[sel];
  const act = (i: number) => () => { setSel(i); setPing((p) => p + 1); };
  return (
    <div className="fg" style={{ "--k": k } as React.CSSProperties}>
      <div className="fg-canvas">
        {[t(lang, "Antes", "Before"), t(lang, "Después", "After")].map((name, i) => (
          <div key={i} className={`fg-frame ${sel === i ? "on" : ""}`} onPointerDown={() => setSel(i)}>
            <span className="fg-title"># {name}</span>
            <div className={`fg-board ${i ? "" : "raw"}`}>{demo(!i, k, act(i))}</div>
          </div>
        ))}
      </div>
      <aside className="fg-panel" aria-label={t(lang, "Inspector", "Inspector")}>
        <div className="fg-tabs"><span>{t(lang, "Diseño", "Design")}</span><span className="on">{t(lang, "Prototipo", "Prototype")}</span></div>
        <section>
          <h4>{sel ? t(lang, "Después", "After") : t(lang, "Antes", "Before")} · {t(lang, "Interacción", "Interaction")}</h4>
          <dl>{spec.rows.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        </section>
        <section>
          <h4>{t(lang, "Curva", "Curve")}<small>{spec.curveName}</small></h4>
          <Bezier curve={spec.curve} ms={spec.ms * k} ping={ping} />
        </section>
        <section>
          <h4>{t(lang, "Velocidad", "Speed")}</h4>
          <div className="fg-seg">
            <button aria-pressed={!slow} onClick={() => setSlow(false)}>1×</button>
            <button aria-pressed={slow} onClick={() => setSlow(true)}>0.2×</button>
          </div>
        </section>
      </aside>
    </div>
  );
}

/* ---------- 01 · Presionar ---------- */
function PressDemo({ lang, raw, k, act }: { lang: Lang; raw: boolean; k: number; act: Act }) {
  const [hold, setHold] = useState(false), [gone, setGone] = useState(false), [saved, setSaved] = useState(0);
  const timer = useRef(0);
  const start = () => {
    act(); if (gone) return;
    if (raw) { setGone(true); return; }
    setHold(true); timer.current = window.setTimeout(() => { setGone(true); setHold(false); }, 2000 * k);
  };
  const stop = () => { clearTimeout(timer.current); setHold(false); };
  return (
    <div className="fg-press">
      <Sel><button className="fg-btn" onPointerDown={act} onClick={() => setSaved((n) => n + 1)}>{t(lang, "Guardar", "Save")}{saved > 0 && <small> · {saved}</small>}</button></Sel>
      <Sel>{gone
        ? <button className="fg-btn ghost" onClick={() => setGone(false)}>↺ {t(lang, "Deshacer", "Undo")}</button>
        : <button className={`fg-btn danger ${hold ? "on" : ""}`} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
            onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }} onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") stop(); }}>
            <span>{raw ? t(lang, "Borrar", "Delete") : t(lang, "Mantené para borrar", "Hold to delete")}</span>
            <span className="fg-fill" aria-hidden>{t(lang, "Mantené para borrar", "Hold to delete")}</span>
          </button>}</Sel>
    </div>
  );
}
export const Press = ({ lang }: { lang: Lang }) => (
  <Canvas lang={lang} demo={(raw, k, act) => <PressDemo lang={lang} raw={raw} k={k} act={act} />} specs={[
    { rows: [[t(lang, "Propiedad", "Property"), "—"], [t(lang, "Duración", "Duration"), "0 ms"], [t(lang, "Al presionar", "On press"), "scale 1"], [t(lang, "Borrar", "Delete"), t(lang, "un toque", "one tap")]], curve: null, curveName: t(lang, "sin animación", "no animation"), ms: 0 },
    { rows: [[t(lang, "Propiedad", "Property"), "transform"], [t(lang, "Duración", "Duration"), "160 ms"], [t(lang, "Al presionar", "On press"), "scale 0.97"], [t(lang, "Borrar", "Delete"), t(lang, "mantener 2 s", "hold 2 s")]], curve: [0.23, 1, 0.32, 1], curveName: "ease-out", ms: 160 },
  ]} />
);

/* ---------- 02 · Origen ---------- */
function OriginDemo({ lang, raw, act }: { lang: Lang; raw: boolean; act: Act }) {
  const [open, setOpen] = useState(false);
  const items = [t(lang, "Copiar enlace", "Copy link"), t(lang, "Duplicar", "Duplicate"), t(lang, "Mover a…", "Move to…")];
  return (
    <div className="fg-origin" onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); } }}>
      <Sel className="fg-anchor"><button className="fg-btn" aria-expanded={open} onClick={() => { act(); setOpen((o) => !o); }}>{t(lang, "Menú", "Menu")} ▾</button></Sel>
      <div className={`fg-pop ${open ? "open" : ""}`} inert={!open}>
        {items.map((x) => <button key={x} onClick={() => setOpen(false)}>{x}</button>)}
      </div>
      {open && <span className={`fg-pin ${raw ? "mid" : ""}`} aria-hidden><em>transform-origin</em></span>}
    </div>
  );
}
export const Origin = ({ lang }: { lang: Lang }) => (
  <Canvas lang={lang} demo={(raw, _k, act) => <OriginDemo lang={lang} raw={raw} act={act} />} specs={[
    { rows: [["transform-origin", t(lang, "centro", "center")], [t(lang, "Desde", "From"), "scale 0"], [t(lang, "Duración", "Duration"), "400 ms"]], curve: [0.42, 0, 1, 1], curveName: "ease-in", ms: 400 },
    { rows: [["transform-origin", t(lang, "arriba a la izquierda", "top left")], [t(lang, "Desde", "From"), "scale 0.96 · 0%"], [t(lang, "Duración", "Duration"), "180 ms"]], curve: [0.23, 1, 0.32, 1], curveName: "ease-out", ms: 180 },
  ]} />
);

/* ---------- 03 · Avisos ---------- */
type Toast = { id: number; text: string; in: boolean; out: boolean };
function ToastsDemo({ lang, raw, k, act }: { lang: Lang; raw: boolean; k: number; act: Act }) {
  const [list, setList] = useState<Toast[]>([]);
  const n = useRef(0);
  const msgs = [t(lang, "Guardado", "Saved"), t(lang, "Enlace copiado", "Link copied"), t(lang, "Exportado", "Exported"), t(lang, "Compartido", "Shared")];
  const drop = (id: number) => {
    if (raw) { setList((l) => l.filter((x) => x.id !== id)); return; }
    setList((l) => l.map((x) => (x.id === id ? { ...x, out: true } : x)));
    setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 200 * k);
  };
  const add = () => {
    act(); const id = ++n.current;
    setList((l) => [...l, { id, text: msgs[id % msgs.length], in: raw, out: false }].slice(-5));
    if (!raw) requestAnimationFrame(() => requestAnimationFrame(() => setList((l) => l.map((x) => (x.id === id ? { ...x, in: true } : x)))));
    setTimeout(() => drop(id), 3500 * k);
  };
  const live = list.filter((x) => !x.out);
  return (
    <div className="fg-toasts">
      <Sel><button className="fg-btn" onClick={add}>{t(lang, "Enviar aviso", "Send toast")}</button></Sel>
      <ol className="fg-stack" aria-live="polite">
        {list.map((x) => { const i = live.length - 1 - live.indexOf(x);
          return <li key={x.id} className={`fg-toast ${x.in ? "in" : ""} ${x.out ? "out" : ""} ${i > 2 ? "hide" : ""}`} style={{ "--i": x.out ? 0 : i } as React.CSSProperties}><i aria-hidden>✓</i>{x.text}</li>; })}
      </ol>
    </div>
  );
}
export const Toasts = ({ lang }: { lang: Lang }) => (
  <Canvas lang={lang} demo={(raw, k, act) => <ToastsDemo lang={lang} raw={raw} k={k} act={act} />} specs={[
    { rows: [[t(lang, "Tipo", "Type"), "keyframes"], [t(lang, "Duración", "Duration"), "400 ms"], [t(lang, "Entrada", "Enter"), "scale 0"], [t(lang, "Orden", "Layout"), t(lang, "lista", "list")]], curve: [0.42, 0, 1, 1], curveName: "ease-in", ms: 400 },
    { rows: [[t(lang, "Tipo", "Type"), "transition"], [t(lang, "Duración", "Duration"), "400 ms"], [t(lang, "Entrada", "Enter"), "translateY 110%"], [t(lang, "Orden", "Layout"), t(lang, "pila · 10 px · 95%", "stack · 10 px · 95%")]], curve: [0.25, 0.1, 0.25, 1], curveName: "ease", ms: 400 },
  ]} />
);
