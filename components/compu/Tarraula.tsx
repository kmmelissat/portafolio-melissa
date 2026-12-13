"use client";
/* Rediseño de Tarraula contado como proceso: un plano que se vuelve foto → un color que se vuelve sistema → dos voces → un motor de movimiento */
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import Img from "@/components/Img";
import "./tarraula.css";

gsap.registerPlugin(ScrollTrigger);
const serif = Playfair_Display({ subsets: ["latin"], preload: false, style: ["normal", "italic"], variable: "--trr-serif" });
const sans = DM_Sans({ subsets: ["latin"], preload: false, variable: "--trr-sans" });

const copy = {
  es: {
    kicker: "Rediseño · Interiorismo", title: ["Del plano", "a la sala", "terminada."], lead: "Rediseñé el sitio de un estudio de interiores. Su proceso (escuchar, diseñar, construir) se volvió la forma de contar el sitio. Bajá despacio.", visit: "Ver el sitio", scroll: "Deslizá",
    steps: [["Escuchamos", "Un plano en blanco y una rejilla: primero, lo que el cliente necesita."], ["Diseñamos", "Aparece la forma, todavía sin color: planos, materiales, visualizaciones."], ["Construimos", "Todo en su lugar. Lo que se diseñó, ya se puede vivir."]],
    s2: "Un solo color", s2t: "De #3D6F7D sale el resto.", s2p: "Definí tres colores de marca y derivé las escalas con color-mix, para que cambiar uno cambie todo.", scale: "Primario", neutral: "Neutros, del carbón",
    s3: "Dos voces", s3t: "Una serif para el oficio, una sans para lo práctico.", words: ["vivir", "trabajar", "disfrutar", "soñar", "crear"], line: "Decoramos el espacio en el que quieres", serifNote: "Playfair Display, con cursiva para el acento", sansNote: "DM Sans, para leer sin esfuerzo", radius: "Esquinas casi rectas: 4 px, como un plano.",
    s4: "Un motor de movimiento", s4t: "Un atributo en el HTML y el efecto aparece.", s4p: "En vez de animar pieza por pieza, armé una capa que lee atributos. Elegí uno:", demoHint: "Se repite al elegirlo", extras: "Y una página /design-system con todos los tokens a la vista.",
    stamp: "Aviso importante", made: "Cómo está hecho",
  },
  en: {
    kicker: "Redesign · Interior design", title: ["From the plan", "to the finished", "room."], lead: "I redesigned an interior design studio's website. Its process (listen, design, build) became the way the site tells its story. Scroll slowly.", visit: "See the site", scroll: "Scroll",
    steps: [["We listen", "A blank plan and a grid: first, what the client needs."], ["We design", "Form appears, still without color: plans, materials, renders."], ["We build", "Everything in place. What was designed can now be lived in."]],
    s2: "One color", s2t: "Everything else comes from #3D6F7D.", s2p: "I defined three brand colors and derived the scales with color-mix, so changing one changes everything.", scale: "Primary", neutral: "Neutrals, from charcoal",
    s3: "Two voices", s3t: "A serif for the craft, a sans for the practical.", words: ["live", "work", "enjoy", "dream", "create"], line: "We decorate the space where you want to", serifNote: "Playfair Display, with italics for the accent", sansNote: "DM Sans, for effortless reading", radius: "Almost square corners: 4 px, like a floor plan.",
    s4: "A motion engine", s4t: "One attribute in the HTML and the effect shows up.", s4p: "Instead of animating piece by piece, I built a layer that reads attributes. Pick one:", demoHint: "Replays when you pick it", extras: "Plus a /design-system page with every token on display.",
    stamp: "Important notice", made: "How it's made",
  },
};

/* etiquetas sobre la foto, en % (las mismas posiciones de la sección de proceso del sitio) */
const tags = [{ x: 44, y: 22 }, { x: 8, y: 50 }, { x: 24, y: 86 }];

/* las mismas fórmulas que globals.css del sitio */
const primary: [string, string][] = [["50", "color-mix(in oklab,#3d6f7d 8%,white)"], ["100", "color-mix(in oklab,#3d6f7d 16%,white)"], ["200", "color-mix(in oklab,#3d6f7d 32%,white)"], ["300", "color-mix(in oklab,#3d6f7d 52%,white)"], ["400", "color-mix(in oklab,#3d6f7d 76%,white)"], ["500", "#3d6f7d"], ["600", "color-mix(in oklab,#3d6f7d 84%,black)"], ["700", "color-mix(in oklab,#3d6f7d 68%,black)"], ["800", "color-mix(in oklab,#3d6f7d 50%,black)"], ["900", "color-mix(in oklab,#3d6f7d 34%,black)"]];
const neutral: [string, string][] = [["50", "color-mix(in oklab,#2d292a 3%,white)"], ["100", "color-mix(in oklab,#383435 8%,white)"], ["200", "color-mix(in oklab,#383435 16%,white)"], ["300", "color-mix(in oklab,#383435 30%,white)"], ["400", "color-mix(in oklab,#383435 48%,white)"], ["500", "color-mix(in oklab,#383435 66%,white)"], ["600", "color-mix(in oklab,#383435 82%,white)"], ["700", "#383435"], ["900", "#2d292a"]];

const fx = [["data-split", "split"], ["data-reveal", "reveal"], ["data-stagger", "stagger"], ["data-clip", "clip"], ["data-count", "count"], ["data-magnetic", "magnetic"]] as const;

function Demo({ id, word }: { id: string; word: string }) {
  const num = useRef<HTMLElement>(null);
  useEffect(() => {
    if (id !== "count" || !num.current) return;
    const o = { v: 0 }, el = num.current;
    const t = gsap.to(o, { v: 200, duration: 1.6, ease: "power3.out", onUpdate: () => { el.textContent = `${Math.round(o.v)}+`; } });
    return () => { t.kill(); };
  }, [id]);
  if (id === "split") return <p className="trrD split"><span><i>{word}</i></span><span><i>línea a línea</i></span></p>;
  if (id === "reveal") return <p className="trrD reveal">Sube y aparece</p>;
  if (id === "stagger") return <div className="trrD stagger">{[0, 1, 2, 3].map((i) => <i key={i} style={{ animationDelay: `${i * 0.1}s` }} />)}</div>;
  if (id === "clip") return <div className="trrD clip"><i /></div>;
  if (id === "count") return <p className="trrD count"><strong ref={num}>0+</strong></p>;
  return <button className="trrD mag" onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.translate = `${(e.clientX - b.left - b.width / 2) * 0.3}px ${(e.clientY - b.top - b.height / 2) * 0.3}px`; }} onPointerLeave={(e) => { e.currentTarget.style.translate = ""; }}>Hablemos</button>;
}

export default function Tarraula() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "tarraula")!;
  const root = useRef<HTMLDivElement>(null), scene = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState<(typeof fx)[number][1]>("split");
  const [w, setW] = useState(0), [step, setStep] = useState(0);

  /* la palabra del título cambia como en el hero del sitio */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setW((x) => (x + 1) % 5), 2200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const scroller = root.current!, sc = scene.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { sc.style.setProperty("--o", "1"); sc.style.setProperty("--s", "1"); sc.style.setProperty("--g", ".25"); setStep(2); return; }
    const ctx = gsap.context((self) => {
      const q = (s: string) => self.selector!(s) as HTMLElement[];
      const on = (trigger: Element, start = "top 80%") => ({ trigger, scroller, start });

      /* 1. el plano se vuelve foto: rejilla → forma sin color → color */
      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
      ScrollTrigger.create({ trigger: q(".trrPin")[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.5, onUpdate: (st) => {
        const k = st.progress;
        const o = k < 0.33 ? lerp(0.05, 0.28, k / 0.33) : k < 0.66 ? lerp(0.28, 0.75, (k - 0.33) / 0.33) : lerp(0.75, 1, (k - 0.66) / 0.34);
        const s = k < 0.66 ? 0 : (k - 0.66) / 0.34, g = k < 0.66 ? 1 : 1 - 0.75 * ((k - 0.66) / 0.34);
        sc.style.setProperty("--o", o.toFixed(3)); sc.style.setProperty("--s", s.toFixed(3)); sc.style.setProperty("--g", g.toFixed(3));
        setStep(k < 0.33 ? 0 : k < 0.66 ? 1 : 2);
      } });
      gsap.from(q(".trrGridLine"), { scaleY: 0, transformOrigin: "50% 0", duration: 1.2, ease: "expo.out", stagger: 0.1, delay: 0.3 });

      /* 2. el color único se reparte en la escala, desde el centro */
      gsap.to(q(".trrBar i"), { opacity: 0, ease: "none", stagger: { each: 0.08, from: 5 }, scrollTrigger: { trigger: q(".trrBars")[0], scroller, start: "top 75%", end: "top 15%", scrub: 0.6 } });
      gsap.from(q(".trrNeut span"), { y: 24, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.06, scrollTrigger: on(q(".trrNeut")[0], "top 90%") });
    }, scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); ctx.revert(); };
  }, [lang]);

  return (
    <div className={`pv trr ${serif.variable} ${sans.variable}`} ref={root} key={lang}>
      <section className="trrHero">
        <div className="trrHeroText">
          <p className="trrKicker">{p.name} · {c.kicker}</p>
          <h1 aria-label={c.title.join(" ")}>{c.title.map((l, i) => <span key={i} aria-hidden><i>{i === 2 ? <em>{l}</em> : l}</i></span>)}</h1>
          <p className="trrLead">{c.lead}</p>
          <div className="trrRow"><a className="trrLink" href={p.url} target="_blank" rel="noreferrer">{c.visit} ↗</a><span className="trrDown">{c.scroll} ↓</span></div>
        </div>
        <svg className="trrPlan" viewBox="0 0 400 300" aria-hidden>
          {[0, 1, 2, 3].map((i) => <path key={i} className="g" pathLength={1} d={`M${i * 133 + 0.5} 0V300`} style={{ animationDelay: `${i * 0.1}s` }} />)}
          <path pathLength={1} className="w" d="M20 20H380V280H20Z" style={{ animationDelay: ".2s" }} />
          <path pathLength={1} className="t" d="M120 14H280V26H120ZM120 20H280" style={{ animationDelay: "1s" }} />
          <path pathLength={1} className="t" d="M120 280V220A60 60 0 0 1 180 280" style={{ animationDelay: "1.2s" }} />
          <path pathLength={1} className="f" d="M40 60H200V100H80V180H40Z" style={{ animationDelay: "1.5s" }} />
          <rect pathLength={1} className="d" x="92" y="112" width="130" height="86" style={{ animationDelay: "1.8s" }} />
          <rect pathLength={1} className="f" x="112" y="128" width="70" height="40" rx="4" style={{ animationDelay: "2s" }} />
          <rect pathLength={1} className="f" x="255" y="165" width="95" height="58" rx="29" style={{ animationDelay: "2.2s" }} />
          {[[275, 153], [330, 153], [275, 236], [330, 236], [246, 194], [359, 194]].map(([x, y], i) => <circle key={i} pathLength={1} className="f" cx={x} cy={y} r="9" style={{ animationDelay: `${2.4 + i * 0.08}s` }} />)}
          <circle pathLength={1} className="f" cx="352" cy="54" r="15" style={{ animationDelay: "3s" }} />
          <path className="x" d="M20 6V14M380 6V14M6 20H14M6 280H14" />
        </svg>
      </section>

      <section className="trrPin"><div className="trrSticky">
        <div className="trrScene" ref={scene}>
          <Img className="trrPhoto" src="/shots/tarraula/sala.jpg" alt="" />
          <div className="trrGrid" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <i key={i} className="trrGridLine" />)}{[0, 1, 2, 3, 4].map((i) => <b key={i} style={{ left: `${i * 25}%` }}>+</b>)}</div>
          {tags.map((t, i) => <span key={i} className={`trrTagPin${step >= i ? " on" : ""}${step === i ? " now" : ""}`} style={{ left: `${t.x}%`, top: `${t.y}%` }}>{c.steps[i][0]}</span>)}
        </div>
        <div className="trrCap" aria-live="polite" key={step}><b>0{step + 1}</b><h2>{c.steps[step][0]}</h2><p>{c.steps[step][1]}</p></div>
      </div></section>

      <section className="trrSec">
        <p className="trrTag">{c.s2}</p><h2>{c.s2t}</h2><p className="trrP">{c.s2p}</p>
        <p className="trrLab">{c.scale}</p>
        <div className="trrBars">{primary.map(([n, v]) => <span className="trrBar" key={n} style={{ background: v }}><i /><b style={{ color: Number(n) >= 400 ? "#fff" : "#2d292a" }}>{n}</b></span>)}</div>
        <p className="trrLab">{c.neutral}</p>
        <div className="trrNeut">{neutral.map(([n, v]) => <span key={n} style={{ background: v, color: Number(n) >= 400 ? "#fff" : "#2d292a" }}>{n}</span>)}</div>
        <code className="trrCode">--color-primary-50: color-mix(in oklab, var(--brand-primary) 8%, white);</code>
      </section>

      <section className="trrSec alt">
        <p className="trrTag">{c.s3}</p><h2>{c.s3t}</h2>
        <p className="trrSpec">{c.line} <span className="trrSel" key={w}><em>{c.words[w]}</em><s /><s /><s /><s /></span><span className="trrDot">.</span></p>
        <div className="trrVoices"><div><b className="a">Aa</b><span>{c.serifNote}</span></div><div><b className="b">Aa</b><span>{c.sansNote}</span></div><div><b className="r" aria-hidden /><span>{c.radius}</span></div></div>
      </section>

      <section className="trrSec">
        <p className="trrTag">{c.s4}</p><h2>{c.s4t}</h2><p className="trrP">{c.s4p}</p>
        <div className="trrFx" role="group">{fx.map(([attr, id]) => <button key={id} className={pick === id ? "on" : ""} aria-pressed={pick === id} onClick={() => setPick(id)}>{attr}</button>)}</div>
        <div className="trrStage"><code>{pick === "count" ? <>data-count=&quot;200&quot; data-suffix=&quot;+&quot;</> : <>&lt;div {fx.find((f) => f[1] === pick)![0]}&gt;</>}</code><div key={pick}><Demo id={pick} word={c.words[w]} /></div><small>{c.demoHint}</small></div>
        <p className="trrP">{c.extras}</p>
      </section>

      <p className="trrStamp" role="note"><strong>{c.stamp}</strong>{p.disclaimer![lang]}</p>

      <footer className="trrMade">
        <h2>{c.made}</h2>
        <p>{p.role[lang]} · {p.period[lang]}</p>
        <p>{ui.stack[lang]}: {p.stack.join(" · ")}</p>
      </footer>
    </div>
  );
}
