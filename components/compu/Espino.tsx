"use client";
/* El Espino como un cuaderno de campo: se siembra a clics, las fotos se voltean y el aviso va como sello */
import { useState } from "react";
import { Climate_Crisis } from "next/font/google";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import "./espino.css";

const display = Climate_Crisis({ subsets: ["latin"], variable: "--esp-head" });

const copy = {
  es: {
    title: "Sembrá un bosque", hint: "Tocá el terreno para plantar", reset: "Empezar de nuevo", count: (n: number) => `${n} ${n === 1 ? "árbol" : "árboles"}`, full: "¡Qué bosque! Hasta llegó el torogoz.",
    hectares: "hectáreas de bosque", hectaresText: "Cada cuadrito es una. Pasá el cursor para verlas reverdecer.",
    album: "Vecinos del parque", flip: "Tocá una foto para voltearla",
    cards: [["torogoz", "Torogoz", "El ave nacional de El Salvador."], ["mapache", "Mapache", "Experto en abrir lo que no debe."], ["parque", "El parque", "Sombra, senderos y aire fresco."]],
    stamp: "Aviso importante", made: "Cómo está hecho", visit: "Ver la landing",
  },
  en: {
    title: "Grow a forest", hint: "Tap the ground to plant", reset: "Start over", count: (n: number) => `${n} ${n === 1 ? "tree" : "trees"}`, full: "What a forest! Even the torogoz showed up.",
    hectares: "hectares of forest", hectaresText: "Each square is one. Hover to watch them turn green.",
    album: "Park neighbors", flip: "Tap a photo to flip it",
    cards: [["torogoz", "Torogoz", "El Salvador's national bird."], ["mapache", "Raccoon", "Expert at opening what it shouldn't."], ["parque", "The park", "Shade, trails and fresh air."]],
    stamp: "Important notice", made: "How it's made", visit: "See the landing page",
  },
};

const GOAL = 12;
type Seed = { x: number; y: number; hue: number };

export default function Espino() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "espino")!;
  const [trees, setTrees] = useState<Seed[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);

  const plant = (e: React.MouseEvent<HTMLButtonElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), key = e.detail === 0; // con teclado no hay posición
    const x = key ? 8 + Math.random() * 84 : ((e.clientX - b.left) / b.width) * 100;
    const y = key ? 55 + Math.random() * 40 : Math.min(97, Math.max(55, ((e.clientY - b.top) / b.height) * 100));
    setTrees((t) => [...t.slice(-59), { x, y, hue: Math.round(Math.random() * 40) }]);
  };

  return (
    <div className={`pv esp ${display.variable}`}>
      <section className="espSky" style={{ "--grow": Math.min(1, trees.length / GOAL) } as React.CSSProperties}>
        <div className="espSun" aria-hidden />
        <div className="espHead">
          <p>{p.name}</p>
          <h1>{c.title}</h1>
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
        {trees.length >= GOAL && <img className="espBird" src="/shots/espino/torogoz.jpg" alt="Torogoz" />}
      </section>

      <p className="espStamp" role="note"><strong>{c.stamp}</strong>{p.disclaimer![lang]}</p>

      <section className="espStory">
        <p>{p.context[lang]}</p>
        <h2><b>91</b> {c.hectares}</h2>
        <p>{c.hectaresText}</p>
        <div className="espPlots" aria-hidden>{Array.from({ length: 91 }, (_, i) => <i key={i} />)}</div>
      </section>

      <section className="espAlbum">
        <h2>{c.album}</h2><p>{c.flip}</p>
        <div>{c.cards.map(([id, name, text]) => (
          <button key={id} className={flipped.includes(id) ? "flip" : ""} aria-pressed={flipped.includes(id)} onClick={() => setFlipped((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))}>
            <span><span><img src={`/shots/espino/${id}.jpg`} alt="" /><strong>{name}</strong></span><span>{text}</span></span>
          </button>
        ))}</div>
      </section>

      <footer className="espFoot">
        <img src="/compu/icons/espino.png" alt="" />
        <h2>{c.made}</h2>
        <p>{p.role[lang]} · {p.period[lang]}</p>
        <p>{ui.stack[lang]}: {p.stack.join(" · ")}</p>
      </footer>
    </div>
  );
}
