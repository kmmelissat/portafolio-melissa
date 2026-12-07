"use client";
/* Boxful como un envío: la caja recorre la pantalla, cada funcionalidad es una guía y las reglas se prueban a mano */
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import "./boxful.css";
import Img from "@/components/Img";

gsap.registerPlugin(ScrollTrigger);

const copy = {
  es: {
    guides: "Lo que viajó conmigo", guide: "Guía",
    marquee: "ENVÍOS · RASTREO · COURIERS · ÚLTIMA MILLA · ", fragile: "Frágil · manejar con código", done: "Entregado",
    scroll: "Deslizá", up: "Este lado hacia arriba", count: "tecnologías",
    stack: "Dentro de la caja", top: "en commits del equipo", zoom: "Ampliar", close: "Cerrar", commits: "commits, sin contar merges. GitHub, a febrero de 2026.", shotsNote: "Capturas de mi informe de experiencia profesional.",
  },
  en: {
    guides: "What shipped with me", guide: "Waybill",
    marquee: "SHIPPING · TRACKING · COURIERS · LAST MILE · ", fragile: "Fragile · handle with code", done: "Delivered",
    scroll: "Scroll", up: "This side up", count: "technologies",
    stack: "Inside the box", top: "in team commits", zoom: "Enlarge", close: "Close", commits: "commits, excluding merges. GitHub, as of February 2026.", shotsNote: "Screenshots from my professional experience report.",
  },
};

function Box() {
  return (
    <svg viewBox="0 0 120 124" aria-hidden>
      <path d="M60 8 110 34 60 60 10 34Z" fill="#ffd4b3" />
      <path d="M10 34 60 60v54L10 88Z" fill="#e8935f" />
      <path d="M110 34 60 60v54l50-26Z" fill="#c96f3f" />
      <path d="M40 18.4 90 44.4 80 49.6 30 23.6Z" fill="#f6dfbd" />
      <path d="M80 49.6 90 44.4V98L80 103.3Z" fill="#dcc29b" />
      <path d="M10 34 60 60 110 34" fill="none" stroke="#fff6" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M60 60v54" stroke="#0002" strokeWidth="1.2" />
      <g transform="matrix(1 .52 0 1 0 0)">
        <rect x="18" y="38.8" width="26" height="24" rx="1.5" fill="#fffdfb" />
        <rect x="21" y="42" width="14" height="2.6" fill="#ff6139" />
        <rect x="21" y="46.6" width="19" height="1.6" fill="#2b120a99" />
        <rect x="21" y="49.8" width="12" height="1.6" fill="#2b120a99" />
        <path d="M21 54.4h1.4v6H21Zm2.6 0h.8v6h-.8Zm2 0h2v6h-2Zm3.2 0h.8v6h-.8Zm1.8 0h1.4v6H30.6Zm2.6 0h.8v6h-.8Zm1.6 0h2v6h-2Z" fill="#2b120a" />
      </g>
      <path d="M62 66 78 74.5" stroke="#fff8" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M12 38 58 62" stroke="#fff3" strokeWidth="1" />
    </svg>
  );
}

/* capturas en public/shots/boxful, en el mismo orden que p.did */
const pics: string[][] = [["links"], ["entregas", "agencia"], ["mapa"], ["shopify", "webinar"], ["creditos"], [], [], [], ["couriers"]];

export default function CineBoxful() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "boxful")!;
  const root = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (zoom) dialog.current?.showModal(); }, [zoom]);
  const guides = p.did.map((d) => { const [name, ...rest] = d[lang].split(": "); const text = rest.join(": "); return { name: name.split(",")[0], text: text || d[lang] }; });

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }
    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as HTMLElement[];
      const scene = (name: string) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true } });

      /* 1. la caja cae, y al bajar sale disparada hacia la derecha */
      gsap.from(q(".bMark"), { y: -60, opacity: 0, duration: 0.9, delay: 0.3, ease: "power3.out" });
      gsap.from(q(".bDrop"), { y: () => -scroller.clientHeight, rotation: -25, duration: 1.3, delay: 0.45, ease: "bounce.out" });
      /* impacto: temblor, onda expansiva, paquetitos volando y sello */
      const hit = gsap.timeline({ delay: 0.92 });
      hit.fromTo(q(".bHero .bPin"), { x: 0, y: 0 }, { keyframes: [{ x: -14, y: 8 }, { x: 11, y: -6 }, { x: -7, y: 4 }, { x: 3, y: -2 }, { x: 0, y: 0 }], duration: 0.4, ease: "none", clearProps: "x,y" }, 0)
        .fromTo(q(".bRing"), { scale: 0.2, opacity: 0.9 }, { scale: 3.2, opacity: 0, duration: 0.9, stagger: 0.12, ease: "power2.out" }, 0)
        .fromTo(q(".bBits i"), { x: 0, y: 0, scale: 0, rotation: 0 }, { x: () => gsap.utils.random(-420, 420), y: () => gsap.utils.random(-380, -120), rotation: () => gsap.utils.random(-540, 540), scale: () => gsap.utils.random(0.5, 1.2), duration: 0.7, ease: "power2.out" }, 0)
        .to(q(".bBits i"), { y: "+=600", opacity: 0, duration: 1, ease: "power2.in" }, 0.7)
        .fromTo(q(".bStamp"), { scale: 4, opacity: 0, rotation: -30 }, { scale: 1, opacity: 1, rotation: -12, duration: 0.35, ease: "back.out(2.5)" }, 0.25);
      /* la caja se inclina siguiendo el puntero */
      const tx = gsap.quickTo(q(".bTilt"), "rotation", { duration: 0.6, ease: "power3" }), ty = gsap.quickTo(q(".bTilt"), "y", { duration: 0.6, ease: "power3" });
      const move = (e: PointerEvent) => { const r = scroller.getBoundingClientRect(); const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5; tx(nx * 16); ty(ny * 24); };
      scroller.addEventListener("pointermove", move);
      self.add(() => () => scroller.removeEventListener("pointermove", move));
      scene(".bHero")
        .to(q(".bBox"), { x: () => scroller.clientWidth * 0.75, rotation: 18, duration: 1, ease: "power2.in" }, 0)
        .fromTo(q(".bRoad"), { backgroundPositionX: 0 }, { backgroundPositionX: -600, duration: 1 }, 0)
        .to(q(".bLead"), { y: -60, opacity: 0, duration: 0.5 }, 0.4)
        .to(q(".bScroll"), { opacity: 0, duration: 0.15 }, 0)
        .fromTo(q(".bSpeed"), { opacity: 0, scaleX: 0.3 }, { opacity: 1, scaleX: 1, duration: 0.4 }, 0.3)
        .to(q(".bShadow"), { opacity: 0, duration: 0.2 }, 0.1)
        .to(q(".bRow1"), { xPercent: -25, duration: 1 }, 0)
        .to(q(".bRow2"), { xPercent: 25, duration: 1 }, 0)
        .to(q(".bStamp"), { y: -120, rotation: 20, opacity: 0, duration: 0.4 }, 0.2)
        .to(q(".bMark"), { scale: 1.15, opacity: 0.15, duration: 0.8 }, 0.2)
        .fromTo(q(".bDone"), { scale: 3, opacity: 0, rotation: 15 }, { scale: 1, opacity: 1, rotation: -8, duration: 0.25, ease: "back.out(2)" }, 0.75);

      /* 2. las guías pasan de lado y la caja avanza por la ruta */
      const rail = q(".bRail")[0];
      scene(".bShip")
        .to(rail, { x: () => -(rail.scrollWidth - scroller.clientWidth), duration: 1 }, 0)
        .fromTo(q(".bTruck"), { left: "0%" }, { left: "100%", duration: 1 }, 0);

      /* 3. las tecnologías entran a la caja */
      gsap.from(q(".bChips li"), { y: -220, rotation: () => gsap.utils.random(-40, 40), opacity: 0, duration: 0.9, stagger: 0.07, ease: "bounce.out", scrollTrigger: { trigger: q(".bInside")[0], scroller, start: "top 60%" } });
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); size.disconnect(); ctx.revert(); };
  }, [lang]);

  return (
    <div className="pv boxful" ref={root} key={lang}>
      <section className="bHero"><div className="bPin">
        <div className="bMarquee" aria-hidden><div className="bRow1"><span>{c.marquee.repeat(4)}</span></div><div className="bRow2"><span>{c.marquee.repeat(4)}</span></div></div>
        <h1 className="bMark"><Img src="/compu/boxful-wordmark.svg" alt={p.name} /></h1>
        <div className="bLead"><p>{p.line[lang]}</p><small>{p.role[lang]} · {p.period[lang]}</small></div>
        <span className="bScroll" aria-hidden>{c.scroll} ↓</span>
        <div className="bBox"><i className="bSpeed" aria-hidden /><i className="bShadow" aria-hidden /><i className="bRing" aria-hidden /><i className="bRing" aria-hidden /><div className="bBits" aria-hidden>{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</div><div className="bTilt"><div className="bDrop"><Box /></div></div><span className="bStamp" aria-hidden>{c.fragile}</span></div>
        <span className="bDone" aria-hidden>✓ {c.done}</span>
        <div className="bRoad" aria-hidden />
      </div></section>

      <p className="bContext">{p.context[lang]}</p>

      <section className="bShip"><div className="bPin">
        <h2>{c.guides}</h2>
        <div className="bRail">{guides.map((g, i) => (
          <div className={`bLabel ${pics[i]?.length ? "wide" : ""}`} key={g.name}>
            <div className="bCode"><span>{c.guide}</span><b>{String(i + 1).padStart(2, "0")}/{String(guides.length).padStart(2, "0")}</b></div>
            <div className="bxText"><h3>{g.name}</h3><p>{g.text[0].toUpperCase() + g.text.slice(1)}</p></div>
            {pics[i]?.length > 0 && <figure className={pics[i].length > 1 ? "two" : ""}>{pics[i].map((f) => <button key={f} onClick={() => setZoom(f)} aria-label={`${c.zoom}: ${g.name}`}><Img src={`/shots/boxful/${f}.png`} alt={g.name} /></button>)}</figure>}<i aria-hidden />
          </div>
        ))}</div>
        <div className="bRoute" aria-hidden><div className="bTruck"><Box /></div></div>
      </div></section>

      <section className="bTop">
        <b>#1</b><h2>{c.top}</h2>
        <p><strong>{lang === "es" ? "1.239" : "1,239"}</strong> {c.commits}</p>
        <small>{c.shotsNote}</small>
      </section>

      <section className="bInside"><h2>{c.stack}</h2><div className="bCarton"><ul className="bChips" aria-label={ui.stack[lang]}>{p.stack.map((s) => <li key={s}>{s}</li>)}</ul><div className="bFront" aria-hidden><span>↑ {c.up}</span><b>{String(p.stack.length).padStart(2, "0")} {c.count}</b></div></div></section>

      {zoom && <dialog className="bZoom" ref={dialog} onClose={() => setZoom("")} onClick={() => dialog.current?.close()}><Img src={`/shots/boxful/${zoom}.png`} alt="" /><button autoFocus>{c.close}</button></dialog>}
    </div>
  );
}
