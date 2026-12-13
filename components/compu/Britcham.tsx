"use client";
/* Rediseño de BritCham contado sobre la pantalla real: cortina antes/después con mis anotaciones, el sistema diseccionado,
   un git diff de lo que encontré, el ritmo como curva y lo que tiré a la basura */
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Montserrat } from "next/font/google";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import Img from "@/components/Img";
import "./britcham.css";

gsap.registerPlugin(ScrollTrigger);
const font = Montserrat({ subsets: ["latin"], preload: false, variable: "--brt-font" });
const ease = gsap.parseEase("power3.out");

type Pin = { x: number; y: number };
/* posiciones sobre la captura del sitio original, en % */
const beforePins: Pin[] = [{ x: 67, y: 44 }, { x: 60.5, y: 57 }, { x: 9, y: 24 }, { x: 31, y: 51 }, { x: 62, y: 8 }];
/* posiciones sobre la captura del rediseño (sección de beneficios) */
const anatomyPins: (Pin & { hex?: string })[] = [{ x: 49, y: 17 }, { x: 5, y: 33, hex: "#F7F9FC" }, { x: 31, y: 58, hex: "#1B154A" }, { x: 76, y: 33, hex: "#B11F2D" }, { x: 8.5, y: 29 }];

const copy = {
  es: {
    kicker: "Rediseño · Cámara de Comercio", title: ["Así rediseñé", "el sitio de la", "cámara"], lead: "Modernizarlo sin perder el tono profesional. Arrastrá la cortina: a la izquierda lo que había, a la derecha lo que hice.", visit: "Ver el sitio",
    s1: "Antes y después", drag: "Arrastrá la cortina o tocá un punto", before: "Antes", after: "Después", slider: "Mover la cortina entre antes y después",
    pins: [["Texto con sombra sobre el fondo", "Solo título y descripción, limpios y sin sombra."], ["Un botón en la portada", "Sin botones en la portada: no se querían."], ["El slider flota dentro de una caja con marco", "La portada ocupa toda la pantalla bajo el menú."], ["Una foto pequeña con sombra", "Foto grande, con corte diagonal y franjas roja y blanca, un guiño a la Union Jack."], ["El idioma no se ve en la portada", "El selector ES / EN vive en el menú, siempre visible."]],
    nums: [[13, "secciones en español e inglés"], [133, "notas inventariadas"], [3, "grafías del nombre"]],
    s2: "Lo que encontré en el camino", s2t: "git diff del contenido", diffNote: "Lo que no pude arreglar, lo anoté para que la cámara lo confirme.",
    diff: [["Enlaces en inglés que llevaban a páginas en español", "Ahora apuntan a su equivalente en inglés", true], ["Formulario de contacto atado a WordPress", "Formulario recreado, con envío por correo (Resend)", true], ["Guía Doing Business alojada en el sitio de Costa Rica", "Guía copiada a la carpeta pública del sitio", true], ["Imágenes rotas y fotos sin texto alternativo", "Anotado en CONTENT_GAPS para que la cámara las reponga", false], ["BRITCHAM, BritCham y Britcham en el mismo texto", "Anotado: la cámara decide cuál es la oficial", false]],
    s3: "Anatomía del sistema", s3t: "Cada decisión, sobre la pantalla.", anat: ["Montserrat: títulos grandes y en negrita, con aire", "Fondo claro para respirar", "Azul de marca", "Rojo: se alterna con el azul para separar sin líneas", "Esquinas muy redondeadas en tarjetas, casi rectas en botones"],
    s4: "Un solo ritmo", s4t: "Todo entra igual: 0,9 s, power3.out, 24 px.", play: "Repetir", slow: "Cámara lenta", fast: "Velocidad real", rhythmNote: "La curva es la de verdad: el punto recorre la que usan las animaciones del sitio. Se cambia en un solo archivo.", t: "tiempo", v: "avance",
    s5: "A la basura", s5t: "También diseñar es quitar.", bin: "descartado",
    cut: [["Cinta de palabras en movimiento", "No gustó"], ["Sección fija que avanza en horizontal", "Cortaba la fluidez"], ["Texto sobre la foto del encabezado", "Tapaba las caras"], ["Botones en la portada", "No se querían"], ["Tarjetas sueltas sin título", "No se entendía qué eran"], ["Tarjetas apiladas en beneficios", "No gustó"]],
    end: "Máximo un efecto protagonista por página; el resto, entradas suaves.", stamp: "Aviso importante", made: "Cómo está hecho",
  },
  en: {
    kicker: "Redesign · Chamber of Commerce", title: ["How I redesigned", "the chamber's", "website"], lead: "Modernize it without losing its professional tone. Drag the curtain: on the left what was there, on the right what I made.", visit: "See the site",
    s1: "Before and after", drag: "Drag the curtain or tap a dot", before: "Before", after: "After", slider: "Move the curtain between before and after",
    pins: [["Text with a shadow over the background", "Title and description only, clean and shadowless."], ["A button on the hero", "No buttons on the hero: they weren't wanted."], ["The slider floats inside a framed box", "The hero fills the whole screen under the menu."], ["A small photo with a drop shadow", "A big photo with a diagonal cut and red and white stripes, a Union Jack nod."], ["The language isn't visible on the hero", "The ES / EN switch lives in the menu, always visible."]],
    nums: [[13, "sections in Spanish and English"], [133, "posts inventoried"], [3, "spellings of the name"]],
    s2: "What I found along the way", s2t: "git diff of the content", diffNote: "What I couldn't fix, I noted so the chamber can confirm it.",
    diff: [["English links that led to Spanish pages", "Now they point to their English equivalent", true], ["Contact form tied to WordPress", "Form rebuilt, sending email through Resend", true], ["Doing Business guide hosted on the Costa Rica site", "Guide copied into the site's public folder", true], ["Broken images and photos without alt text", "Noted in CONTENT_GAPS so the chamber can restore them", false], ["BRITCHAM, BritCham and Britcham in the same text", "Noted: the chamber decides which is official", false]],
    s3: "Anatomy of the system", s3t: "Every decision, on the screen.", anat: ["Montserrat: big bold titles with room to breathe", "Light background to breathe", "Brand blue", "Red: alternates with blue to separate without lines", "Very rounded corners on cards, almost square on buttons"],
    s4: "One rhythm", s4t: "Everything enters the same way: 0.9 s, power3.out, 24 px.", play: "Replay", slow: "Slow motion", fast: "Real speed", rhythmNote: "The curve is the real one: the dot rides the same curve the site's animations use. Changed in one single file.", t: "time", v: "progress",
    s5: "Into the trash", s5t: "Designing is also removing.", bin: "discarded",
    cut: [["Moving word ticker", "Not liked"], ["Pinned section scrolling sideways", "It broke the flow"], ["Text over the header photo", "It covered faces"], ["Buttons on the hero", "Not wanted"], ["Loose cards with no title", "You couldn't tell what they were"], ["Stacked benefit cards", "Not liked"]],
    end: "At most one lead effect per page; the rest, soft entrances.", stamp: "Important notice", made: "How it's made",
  },
};

export default function Britcham() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "britcham")!;
  const root = useRef<HTMLDivElement>(null), curtain = useRef<HTMLDivElement>(null), dot = useRef<SVGCircleElement>(null), trail = useRef<SVGPathElement>(null);
  const [x, setX] = useState(100), [pin, setPin] = useState<number | null>(0), [anat, setAnat] = useState<number | null>(null);
  const [slow, setSlow] = useState(false), [run, setRun] = useState(0), [thrown, setThrown] = useState(0);
  const dragging = useRef(false), swept = useRef(false);

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setX(74); setThrown(6); return; }
    const ctx = gsap.context((self) => {
      const q = (s: string) => self.selector!(s) as HTMLElement[];
      const on = (trigger: Element, start = "top 80%") => ({ trigger, scroller, start });

      /* la cortina se abre sola la primera vez que se ve */
      const o = { v: 100 };
      gsap.to(o, { v: 74, duration: 1.8, ease: "power3.inOut", scrollTrigger: { ...on(q(".brtCurtain")[0], "top 70%"), once: true }, onStart: () => { swept.current = true; }, onUpdate: () => { if (swept.current) setX(o.v); } });
      gsap.from(q(".brtPin"), { scale: 0, duration: 0.6, ease: "back.out(2.5)", stagger: 0.1, scrollTrigger: on(q(".brtCurtain")[0], "top 60%") });
      q(".brtNum b").forEach((el) => { const to = Number(el.dataset.to), n = { v: 0 }; gsap.to(n, { v: to, duration: 1.4, ease: "power3.out", scrollTrigger: on(el), onUpdate: () => { el.textContent = String(Math.round(n.v)); } }); });

      /* el diff se escribe línea por línea */
      gsap.from(q(".brtDiff li"), { y: 24, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.18, scrollTrigger: on(q(".brtDiff")[0], "top 75%") });

      /* anatomía: los puntos aparecen sobre la pantalla */
      gsap.from(q(".brtAnat .brtPin"), { scale: 0, duration: 0.6, ease: "back.out(2.5)", stagger: 0.12, scrollTrigger: on(q(".brtAnat")[0], "top 65%") });

      /* lo descartado cae a la basura, uno por uno */
      const items = q(".brtCut li"), bin = q(".brtBin")[0];
      ScrollTrigger.create({ trigger: q(".brtTrash")[0], scroller, start: "top 55%", once: true, onEnter: () => {
        const tl = gsap.timeline({ delay: 0.4 });
        items.forEach((el, i) => {
          const dx = bin.getBoundingClientRect().left + bin.offsetWidth / 2 - (el.getBoundingClientRect().left + el.offsetWidth / 2);
          const dy = bin.getBoundingClientRect().top - el.getBoundingClientRect().top;
          tl.to(el, { x: dx, y: dy, rotate: gsap.utils.random(-25, 25), scale: 0.3, opacity: 0, duration: 0.7, ease: "power2.in", onComplete: () => setThrown((n) => n + 1) }, i * 0.45);
        });
        tl.fromTo(bin, { rotate: -4 }, { rotate: 4, duration: 0.1, repeat: 5, yoyo: true, ease: "none" }, 0.7);
      } });
    }, scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); ctx.revert(); };
  }, [lang]);

  /* la curva de 0,9 s: el punto recorre power3.out */
  useEffect(() => {
    const d = dot.current, tr = trail.current;
    if (!d || !tr) return;
    const o = { t: 0 };
    const tw = gsap.to(o, { t: 1, duration: slow ? 3.6 : 0.9, ease: "none", onUpdate: () => {
      const px = o.t * 200, py = 200 - ease(o.t) * 200;
      d.setAttribute("cx", String(px)); d.setAttribute("cy", String(py));
      let path = "M0 200"; for (let i = 1; i <= 40; i++) { const t = (o.t * i) / 40; path += ` L${t * 200} ${200 - ease(t) * 200}`; }
      tr.setAttribute("d", path);
    } });
    return () => { tw.kill(); };
  }, [run, slow]);

  const move = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const b = curtain.current!.getBoundingClientRect();
    setX(Math.min(100, Math.max(0, ((e.clientX - b.left) / b.width) * 100)));
  };

  return (
    <div className={`pv brt ${font.variable}`} ref={root} key={lang}>
      <section className="brtHero">
        <div className="brtHeroText">
          <p className="brtKicker">{p.name} · {c.kicker}</p>
          <h1 aria-label={c.title.join(" ")}>{c.title.map((l, i) => <span key={i} aria-hidden><i>{l}</i></span>)}</h1>
          <p className="brtLead">{c.lead}</p>
          <a className="brtLink" href={p.url} target="_blank" rel="noreferrer">{c.visit} ↗</a>
        </div>
        <div className="brtHeroArt" aria-hidden><i /><i /><i /></div>
      </section>

      <section className="brtSec">
        <p className="brtTag">{c.s1}</p>
        <div className="brtCurtain" ref={curtain} onPointerDown={(e) => { dragging.current = true; swept.current = false; e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={move} onPointerUp={() => { dragging.current = false; }}>
          <Img className="brtShot" src="/shots/britcham/after.jpg" alt={c.after} />
          <div className="brtBefore" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>
            <Img className="brtShot" src="/shots/britcham/before.jpg" alt={c.before} />
            {beforePins.map((pp, i) => <button key={i} className={`brtPin${pin === i ? " on" : ""}`} style={{ left: `${pp.x}%`, top: `${pp.y}%` }} aria-label={c.pins[i][0]} onPointerDown={(e) => e.stopPropagation()} onClick={() => setPin(i)}><b>{i + 1}</b></button>)}
          </div>
          <span className="brtLabel l">{c.before}</span><span className="brtLabel r">{c.after}</span>
          <div className="brtHandle" style={{ left: `${x}%` }} aria-hidden><i>⇆</i></div>
          <input className="brtRange" type="range" min={0} max={100} value={Math.round(x)} onChange={(e) => { swept.current = false; setX(+e.target.value); }} aria-label={c.slider} />
        </div>
        <p className="brtHint">{c.drag}</p>
        <div className="brtNote" role="status" key={pin}>{pin !== null && <><s>{c.pins[pin][0]}</s><strong>{c.pins[pin][1]}</strong></>}</div>
        <dl className="brtNums">{c.nums.map(([n, l]) => <div className="brtNum" key={l}><dt><b data-to={n}>{n}</b></dt><dd>{l}</dd></div>)}</dl>
      </section>

      <section className="brtSec dark">
        <p className="brtTag">{c.s2}</p><h2>{c.s2t}</h2>
        <ul className="brtDiff">{c.diff.map(([bad, good, fixed]) => (
          <li key={String(bad)} className={fixed ? "" : "open"}>
            <p className="del"><span>−</span>{bad}</p>
            <p className="add"><span>{fixed ? "+" : "?"}</span>{good}</p>
          </li>
        ))}</ul>
        <p className="brtHint">{c.diffNote}</p>
      </section>

      <section className="brtSec">
        <p className="brtTag">{c.s3}</p><h2>{c.s3t}</h2>
        <div className="brtAnat">
          <Img className="brtShot" src="/shots/britcham/benefits.jpg" alt="" />
          {anatomyPins.map((pp, i) => <button key={i} className={`brtPin${anat === i ? " on" : ""}`} style={{ left: `${pp.x}%`, top: `${pp.y}%` }} onClick={() => setAnat(anat === i ? null : i)} aria-label={c.anat[i]} aria-pressed={anat === i}><b>{i + 1}</b></button>)}
        </div>
        <ol className="brtAnatList">{c.anat.map((a, i) => <li key={a} className={anat === i ? "on" : ""}><button onClick={() => setAnat(anat === i ? null : i)}><b>{i + 1}</b>{anatomyPins[i].hex && <i style={{ background: anatomyPins[i].hex }} />}{a}{anatomyPins[i].hex && <code>{anatomyPins[i].hex}</code>}</button></li>)}</ol>
      </section>

      <section className="brtSec alt">
        <p className="brtTag">{c.s4}</p><h2>{c.s4t}</h2>
        <div className="brtRhythm">
          <svg viewBox="-12 -12 224 224" role="img" aria-label="power3.out">
            <path d="M0 200 H200 M0 200 V0" className="axis" /><path d="M0 200 C43 78 71 0 200 0" className="ref" /><path ref={trail} className="trail" d="M0 200" />
            <circle ref={dot} r="7" cx="0" cy="200" />
            <text x="204" y="198" className="lbl">{c.t}</text><text x="4" y="8" className="lbl">{c.v}</text>
          </svg>
          <div className="brtRhythmSide">
            <div className="brtCardDemo" key={`${run}${slow}`} style={{ animationDuration: slow ? "3.6s" : "0.9s" }}><b>BritCham</b><span>{c.pins[0][1].split(",")[0]}</span></div>
            <div className="brtBtns"><button onClick={() => setRun((r) => r + 1)}>{c.play}</button><button className="ghost" aria-pressed={slow} onClick={() => setSlow((s) => !s)}>{slow ? c.fast : c.slow}</button></div>
            <p className="brtHint">{c.rhythmNote}</p>
          </div>
        </div>
      </section>

      <section className="brtSec brtTrash">
        <p className="brtTag">{c.s5}</p><h2>{c.s5t}</h2>
        <ul className="brtCut">{c.cut.map(([what, why]) => <li key={what}><strong>{what}</strong><span>{why}</span></li>)}</ul>
        <div className="brtBin" aria-hidden><i>🗑</i><b>{thrown}</b><span>{c.bin}</span></div>
        <p className="brtEnd">{c.end}</p>
      </section>

      <p className="brtStamp" role="note"><strong>{c.stamp}</strong>{p.disclaimer![lang]}</p>

      <footer className="brtMade">
        <h2>{c.made}</h2>
        <p>{p.role[lang]} · {p.period[lang]}</p>
        <p>{ui.stack[lang]}: {p.stack.join(" · ")}</p>
      </footer>
    </div>
  );
}
