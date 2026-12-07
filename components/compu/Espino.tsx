"use client";
/* El Espino como un cuaderno de campo: se siembra a clics, las fotos se voltean y el aviso va como sello */
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Climate_Crisis, Cause } from "next/font/google";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import "./espino.css";
import Img from "@/components/Img";

const display = Climate_Crisis({ subsets: ["latin"], preload: false, variable: "--esp-head" });
const body = Cause({ subsets: ["latin"], preload: false, variable: "--esp-cause" });

const copy = {
  es: {
    title: "Sembrá un bosque", hint: "Tocá el terreno para plantar", reset: "Empezar de nuevo", count: (n: number) => `${n} ${n === 1 ? "árbol" : "árboles"}`, full: "¡Qué bosque! Hasta llegó el torogoz.",
    hectares: "hectáreas de bosque", hectaresText: "Cada cuadrito es una. Pasá el cursor para verlas reverdecer.",
    album: "Vecinos del parque", flip: "Tocá una foto para voltearla",
    cards: [["torogoz", "Torogoz", "El ave nacional de El Salvador."], ["mapache", "Mapache", "Experto en abrir lo que no debe."], ["parque", "El parque", "Sombra, senderos y aire fresco."]],
    steps: [["Grid", "12 columnas y mucho aire: la página se arma como una revista."], ["Paleta", "Verdes que crecen, menta de fondo y un naranja que solo grita en las alertas."], ["Tipografía", "Climate Crisis para gritar, Cause para conversar."], ["Componentes", "Hero, ticker, números, problemas y llamados a actuar: piezas que se repiten."], ["Movimiento", "GSAP en toda la página: letras que brotan, contadores, un ticker que sigue tu scroll y stickers que se arrastran."], ["Final", "Todo junto: una landing que se siente movimiento, no folleto."]],
    designTitle: "Cómo la diseñé", hero: "Salvemos El Espino", people: "personas unidas", sign: "Firma la petición", numbers: "Los números no mienten", problem: "Lo que está en juego",
    probCards: ["Crisis hídrica", "Calidad del aire", "Isla de calor"],
    stamp: "Aviso importante", made: "Cómo está hecho", visit: "Ver la landing",
  },
  en: {
    title: "Grow a forest", hint: "Tap the ground to plant", reset: "Start over", count: (n: number) => `${n} ${n === 1 ? "tree" : "trees"}`, full: "What a forest! Even the torogoz showed up.",
    hectares: "hectares of forest", hectaresText: "Each square is one. Hover to watch them turn green.",
    album: "Park neighbors", flip: "Tap a photo to flip it",
    cards: [["torogoz", "Torogoz", "El Salvador's national bird."], ["mapache", "Raccoon", "Expert at opening what it shouldn't."], ["parque", "The park", "Shade, trails and fresh air."]],
    steps: [["Grid", "12 columns and lots of air: the page is laid out like a magazine."], ["Palette", "Greens that grow, a mint background and an orange that only shouts in alerts."], ["Typography", "Climate Crisis to shout, Cause to talk."], ["Components", "Hero, ticker, numbers, problems and calls to action: pieces that repeat."], ["Motion", "GSAP across the page: sprouting letters, counters, a ticker that follows your scroll and draggable stickers."], ["Final", "All together: a landing that feels like a movement, not a brochure."]],
    designTitle: "How I designed it", hero: "Salvemos El Espino", people: "people united", sign: "Sign the petition", numbers: "Numbers don't lie", problem: "What's at stake",
    probCards: ["Water crisis", "Air quality", "Heat island"],
    stamp: "Important notice", made: "How it's made", visit: "See the landing page",
  },
};

gsap.registerPlugin(ScrollTrigger);

const GOAL = 12;
/* la paleta real del sitio */
const palette = [["#22D478", "Brote"], ["#1BA961", "Bosque"], ["#E8FDDB", "Menta"], ["#BEF6AF", "Hoja"], ["#FF6B35", "Alerta"], ["#0F172A", "Tinta"]];
const ticker = "REFORESTACIÓN ✦ CONSERVACIÓN ✦ BIODIVERSIDAD ✦ ACCIÓN ✦ EL ESPINO ✦ VIDA ✦ BOSQUE ✦ ";
type Seed = { x: number; y: number; hue: number };

export default function Espino() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "espino")!;
  const [trees, setTrees] = useState<Seed[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const plots = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /* tres semillas solas para que el terreno no arranque vacío */
    const seeds = [[22, 78], [74, 84], [48, 92]].map(([x, y], i) => setTimeout(() => setTrees((t) => [...t, { x, y, hue: 10 + i * 8 }]), 1100 + i * 350));
    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as HTMLElement[];
      /* 1. el título brota palabra por palabra */
      gsap.from(q(".espHead h1 span"), { y: 60, scaleY: 0, transformOrigin: "50% 100%", opacity: 0, duration: 0.9, stagger: 0.12, ease: "back.out(2.2)", delay: 0.2 });
      gsap.from(q(".espHead > :not(h1)"), { y: 20, opacity: 0, duration: 0.6, stagger: 0.08, delay: 0.7 });

      /* 2. el lienzo: grid → paleta → tipografía → componentes → final */
      const d = gsap.timeline({ defaults: { ease: "power2.out" }, scrollTrigger: { trigger: q(".espDesign")[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.8 } });
      const step = (i: number, at: number) => d.to(q(".espSteps li"), { opacity: (k: number) => (k === i ? 1 : 0.25), x: (k: number) => (k === i ? 0 : -8), duration: 0.2 }, at);
      step(0, 0);
      d.from(q(".espCols i"), { scaleY: 0, transformOrigin: "50% 0", stagger: 0.03, duration: 0.5 }, 0);
      step(1, 1);
      d.from(q(".espSwatch"), { y: 80, scale: 0, rotation: () => gsap.utils.random(-30, 30), stagger: 0.08, duration: 0.5, ease: "back.out(2)" }, 1)
        .to(q(".espSwatch"), { y: -40, opacity: 0, stagger: 0.04, duration: 0.3 }, 1.8);
      step(2, 2);
      d.from(q(".espType > *"), { yPercent: 60, opacity: 0, stagger: 0.12, duration: 0.4, ease: "back.out(1.8)" }, 2)
        .to(q(".espType"), { scale: 0.6, opacity: 0, duration: 0.3 }, 2.8);
      step(3, 3);
      d.from(q(".espMock [data-b]"), { opacity: 0, scale: 0.85, y: 30, stagger: 0.06, duration: 0.4, ease: "back.out(1.6)" }, 3)
        .to(q(".espMock"), { "--skin": 1, duration: 0.5, ease: "none" }, 4)
        .to(q(".espCols"), { opacity: 0, duration: 0.3 }, 4);
      step(4, 4.6);
      d.fromTo(q(".espMock .mBar"), { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "none" }, 4.6)
        .from(q(".espMock .mHero strong"), { yPercent: 70, scaleY: 0.3, opacity: 0, transformOrigin: "50% 100%", duration: 0.4, ease: "back.out(2.4)" }, 4.6)
        .to(q(".espMock .mTicker span"), { xPercent: -30, skewX: -12, duration: 0.6 }, 4.7)
        .to(q(".espMock .mTicker span"), { skewX: 0, duration: 0.2 }, 5.3)
        .from(q(".espMock .mNums i"), { scale: 0, rotation: -20, stagger: 0.08, duration: 0.35, ease: "back.out(3)" }, 4.8)
        .from(q(".espMock .mCards i"), { rotationX: -90, transformOrigin: "50% 0", stagger: 0.08, duration: 0.35 }, 5);
      step(5, 5.6);
      d.from(q(".espMock img"), { clipPath: "inset(0 100% 0 0)", stagger: 0.08, duration: 0.4, ease: "power3.inOut" }, 5.6)
        .fromTo(q(".espMock"), { scale: 1 }, { scale: 1.04, duration: 0.5 }, 6);

      /* 3. las 91 hectáreas reverdecen en desorden y el número cuenta */
      const n = { v: 0 }, out = q(".espStory h2 b")[0];
      gsap.timeline({ scrollTrigger: { trigger: plots.current, scroller, start: "top 85%", end: "bottom 45%", scrub: 0.6 } })
        .fromTo(q(".espPlots i"), { backgroundColor: "#b8a67e", scale: 0.6 }, { backgroundColor: "#22d478", scale: 1, stagger: { each: 0.01, from: "random" }, ease: "back.out(2)" }, 0)
        .fromTo(n, { v: 0 }, { v: 91, ease: "none", duration: 1.9, onUpdate: () => { out.textContent = String(Math.round(n.v)); } }, 0);

      /* 4. las fotos caen sobre la mesa como polaroids */
      gsap.from(q(".espAlbum button"), { y: -300, rotation: () => gsap.utils.random(-35, 35), opacity: 0, duration: 1, stagger: 0.15, ease: "bounce.out", scrollTrigger: { trigger: q(".espAlbum")[0], scroller, start: "top 65%" } });
    }, scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { seeds.forEach(clearTimeout); clearTimeout(later); ctx.revert(); };
  }, [lang]);

  const plant = (e: React.MouseEvent<HTMLButtonElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), key = e.detail === 0; // con teclado no hay posición
    const x = key ? 8 + Math.random() * 84 : ((e.clientX - b.left) / b.width) * 100;
    const y = key ? 55 + Math.random() * 40 : Math.min(97, Math.max(55, ((e.clientY - b.top) / b.height) * 100));
    setTrees((t) => [...t.slice(-59), { x, y, hue: Math.round(Math.random() * 40) }]);
  };

  return (
    <div className={`pv esp ${display.variable} ${body.variable}`} ref={root}>
      <section className="espSky" style={{ "--grow": Math.min(1, trees.length / GOAL) } as React.CSSProperties}>
        <div className="espSun" aria-hidden />
        <div className="espHead">
          <p>{p.name}</p>
          <h1 aria-label={c.title}>{c.title.split(" ").map((w, i) => <span key={i} aria-hidden>{w} </span>)}</h1>
          <p aria-live="polite"><strong>{c.count(trees.length)}</strong> · {trees.length >= GOAL ? c.full : c.hint}</p>
          {trees.length > 0 && <button onClick={() => setTrees([])}>{c.reset}</button>}
          <a href={p.url} target="_blank" rel="noreferrer">{c.visit} ↗</a>
        </div>
        <button className="espLand" onClick={plant} aria-label={c.hint}>
          {trees.map((t, i) => (
            <svg key={i} viewBox="0 0 60 80" style={{ left: `${t.x}%`, top: `${t.y}%`, zIndex: Math.round(t.y), width: `${t.y * 0.13 - 3}cqw`, filter: `hue-rotate(${t.hue - 20}deg)` }} aria-hidden>
              <path d="M26 45h8l3 35H23Z" fill="#7a4f2e" /><g fill="#17934f"><circle cx="18" cy="38" r="17" /><circle cx="42" cy="38" r="17" /></g><g fill="#22d478"><circle cx="30" cy="22" r="21" /><circle cx="27" cy="38" r="13" /></g>
            </svg>
          ))}
        </button>
        {trees.length >= GOAL && <Img className="espBird" src="/shots/espino/torogoz.jpg" alt="Torogoz" />}
      </section>

      <section className="espDesign"><div className="espDesignPin">
        <aside><h2>{c.designTitle}</h2><ol className="espSteps">{c.steps.map(([t, d], i) => <li key={t}><b>{String(i + 1).padStart(2, "0")}</b><strong>{t}</strong><span>{d}</span></li>)}</ol></aside>
        <div className="espBoard" aria-hidden>
          <div className="espCols">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
          <div className="espPalette">{palette.map(([hex, name]) => <span key={hex} className="espSwatch" style={{ background: hex }}><b>{name}</b>{hex}</span>)}</div>
          <div className="espType"><span className="espTypeA">Aa</span><span className="espTypeLabel">Climate Crisis</span><span className="espTypeB">Aa</span><span className="espTypeLabel">Cause</span></div>
          <div className="espMock">
            <div data-b className="mNav"><Img src="/compu/icons/espino.png" alt="" /><i /><i /><i /><em>{c.sign}</em><span className="mBar" /></div>
            <div data-b className="mHero"><small>185k+ {c.people}</small><strong>{c.hero}</strong><em>✍ {c.sign}</em></div>
            <div data-b className="mPhotos"><Img src="/shots/espino/parque.jpg" alt="" /><Img src="/shots/espino/torogoz.jpg" alt="" /><Img src="/shots/espino/mapache.jpg" alt="" /></div>
            <div data-b className="mTicker"><span>{ticker.repeat(3)}</span></div>
            <div data-b className="mNums"><strong>{c.numbers}</strong><i>91 ha</i><i>11.71%</i><i>0+</i></div>
            <div data-b className="mCards"><strong>{c.problem}</strong>{c.probCards.map((t, i) => <i key={t}><b>0{i + 1}</b>{t}</i>)}</div>
          </div>
        </div>
      </div></section>

      <p className="espStamp" role="note"><strong>{c.stamp}</strong>{p.disclaimer![lang]}</p>

      <section className="espStory">
        <p>{p.context[lang]}</p>
        <h2><b>91</b> {c.hectares}</h2>
        <p>{c.hectaresText}</p>
        <div className="espPlots" aria-hidden ref={plots}>{Array.from({ length: 91 }, (_, i) => <i key={i} />)}</div>
      </section>

      <section className="espAlbum">
        <h2>{c.album}</h2><p>{c.flip}</p>
        <div>{c.cards.map(([id, name, text]) => (
          <button key={id} className={flipped.includes(id) ? "flip" : ""} aria-pressed={flipped.includes(id)} onClick={() => setFlipped((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))}>
            <span><span><Img src={`/shots/espino/${id}.jpg`} alt="" /><strong>{name}</strong></span><span>{text}</span></span>
          </button>
        ))}</div>
      </section>

      <footer className="espFoot">
        <Img src="/compu/icons/espino.png" alt="" />
        <h2>{c.made}</h2>
        <p>{p.role[lang]} · {p.period[lang]}</p>
        <p>{ui.stack[lang]}: {p.stack.join(" · ")}</p>
      </footer>
    </div>
  );
}
