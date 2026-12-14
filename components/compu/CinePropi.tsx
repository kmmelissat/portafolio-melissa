"use client";
/* Propi: una casa que se abre, tres países que cruzan, un edificio de pisos, el muro de Pia y un plano */
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects, pia, piaUi, ui } from "@/lib/content";
import { stories } from "@/lib/stories";
import type { Shot } from "@/lib/shots";
import "./propi.css";
import Img from "@/components/Img";

gsap.registerPlugin(ScrollTrigger);

const countries = [["El Salvador", "El Salvador"], ["Guatemala", "Guatemala"], ["Panamá", "Panama"]];

/* el header se llena con el producto: capturas reales dentro de la palabra y piezas de la interfaz flotando alrededor */
const mosaic = [["cover", "parati", "galeria"], ["favmapa", "estimate", "02"], ["favlistas", "comparador", "lugares"], ["megamenu", "01", "referidos"]];
type Chip = { cls: string; icon?: string; img?: string; title: [string, string]; sub: [string, string]; bar?: boolean };
const chips: Chip[] = [
  { cls: "c1", icon: "✦", title: ["Para ti", "For you"], sub: ["Dentro de tu presupuesto", "Within your budget"] },
  { cls: "c2", img: "cover", title: ["Desde $217,515", "From $217,515"], sub: ["Utila 6-5 · Santa Tecla", "Utila 6-5 · Santa Tecla"] },
  { cls: "c3", icon: "♥", title: ["Guardado", "Saved"], sub: ["Lista «Inversión»", "“Investment” list"] },
  { cls: "c4", icon: "📍", title: ["Parque Maquilishuat", "Maquilishuat Park"], sub: ["4.7 ★ · a 5 min", "4.7 ★ · 5 min away"] },
  { cls: "c5", title: ["Propi Estimate", "Propi Estimate"], sub: ["En el promedio", "On average"], bar: true },
  { cls: "c6", icon: "🌎", title: ["3 países", "3 countries"], sub: ["🇸🇻 🇬🇹 🇵🇦", "🇸🇻 🇬🇹 🇵🇦"] },
];

function Screen({ shot, alt, play = false }: { shot?: Shot; alt: string; play?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = video.current; if (!v) return; if (play) v.play().catch(() => {}); else v.pause(); }, [play]);
  if (!shot?.src) return null;
  return shot.video ? <video ref={video} src={shot.src} muted loop playsInline preload="metadata" aria-label={alt} /> : <Img src={shot.src} alt={alt} />;
}

export default function CinePropi({ cover, shots, piaShots }: { cover: Shot; shots: Shot[]; piaShots: Shot[] }) {
  const { lang } = useLang();
  const p = projects.find((x) => x.slug === "propi")!, s = stories.propi, es = lang === "es";
  const root = useRef<HTMLDivElement>(null);
  const [floor, setFloor] = useState(0);
  const n = s.steps.length;
  const wall = piaShots.map((shot, k) => ({ shot, label: pia.screens[k].label[lang] })).filter((x) => x.shot.src);

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }
    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as HTMLElement[];
      const scene = (name: string, extra: ScrollTrigger.Vars = {}) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true, ...extra } });

      /* 1. la cámara entra por la "o" de propi y aparece la pantalla */
      gsap.from(q(".pIn"), { scale: 0.7, opacity: 0, duration: 1.4, ease: "expo.out", delay: 0.2 });
      gsap.from(q(".pChip"), { y: 40, opacity: 0, scale: 0.8, stagger: 0.08, duration: 0.9, delay: 0.5, ease: "back.out(1.6)" });
      gsap.from(q(".pIntro > *"), { y: 30, opacity: 0, stagger: 0.12, duration: 0.9, delay: 0.7, ease: "power3.out" });
      /* quickTo reutiliza un solo tween por propiedad; el tamaño se lee al cambiar, no en cada movimiento */
      const pic = { x: gsap.quickTo(q(".pPic")[0], "xPercent", { duration: 1, ease: "power3.out" }), y: gsap.quickTo(q(".pPic")[0], "yPercent", { duration: 1, ease: "power3.out" }) };
      const chip = { x: gsap.quickTo(q(".pChips")[0], "x", { duration: 1.2, ease: "power3.out" }), y: gsap.quickTo(q(".pChips")[0], "y", { duration: 1.2, ease: "power3.out" }) };
      const glow = { x: gsap.quickTo(q(".pGlow")[0], "x", { duration: 0.8, ease: "power3.out" }), y: gsap.quickTo(q(".pGlow")[0], "y", { duration: 0.8, ease: "power3.out" }) };
      let r = scroller.getBoundingClientRect();
      const measure = () => { r = scroller.getBoundingClientRect(); };
      const mv = (e: PointerEvent) => { const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        pic.x(x * -14); pic.y(y * -14); chip.x(x * 40); chip.y(y * 40); glow.x(x * r.width); glow.y(y * r.height); };
      addEventListener("resize", measure);
      scroller.addEventListener("pointermove", mv);
      scene(".pOpen")
        /* solo las letras crecen 34x, como vector dentro del SVG: escalar la capa HTML trababa la GPU al volver arriba */
        .fromTo(q(".pHole"), { scale: 1, svgOrigin: "500 240" }, { scale: 34, svgOrigin: "500 240", duration: 1, ease: "power3.in" }, 0)
        .fromTo(q(".pFill"), { scale: 1 }, { scale: () => Math.max(1.2, 1.2 * q(".pPin")[0].clientHeight / q(".pZoom")[0].clientHeight), duration: 1, ease: "power3.in" }, 0)
        .fromTo(q(".pHouse"), { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.45, ease: "power2.out" }, 0.55)
        .to(q(".pZoom"), { autoAlpha: 0, duration: 0.15 }, 0.85)
        .to(q(".pIntro"), { opacity: 0, y: -50, duration: 0.2 }, 0)
        .to(q(".pChip"), { opacity: 0, scale: 1.6, x: (i) => (i % 2 ? 1 : -1) * 300, duration: 0.3, stagger: 0.02 }, 0)
        .to({}, { duration: 0.25 });

      /* 2. los países cruzan en sentidos opuestos */
      q(".pLane").forEach((el, i) => gsap.fromTo(el, { xPercent: i % 2 ? -45 : 5 }, { xPercent: i % 2 ? 5 : -45, ease: "none", scrollTrigger: { trigger: q(".pLands")[0], scroller, start: "top bottom", end: "bottom top", scrub: 0.5 } }));

      /* 3. carrusel 3D: las pantallas giran y se acercan al centro */
      const shotsEl = q(".pShot");
      const place = (p: number) => { const pos = p * (n - 1); shotsEl.forEach((el, i) => { const d = i - pos, a = Math.min(Math.abs(d), 2.2);
        gsap.set(el, { xPercent: d * 104, rotationY: Math.max(-62, Math.min(62, -d * 40)), scale: 1 - a * 0.14, z: -a * 220, opacity: 1 - a * 0.32, zIndex: 100 - Math.round(a * 10) }); }); };
      place(0);
      ScrollTrigger.create({ trigger: q(".pTower")[0], scroller, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (t) => { place(t.progress); setFloor(Math.min(n - 1, Math.round(t.progress * (n - 1)))); } });
      gsap.fromTo(q(".pBar2 i"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: q(".pTower")[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.3 } });

      /* 4. el muro de Pia se endereza y sus columnas se cruzan */
      scene(".pPia")
        .fromTo(q(".pWall"), { rotationX: 48, rotationZ: -24, scale: 1.25 }, { rotationX: 14, rotationZ: -8, scale: 1, duration: 1 }, 0)
        .fromTo(q(".pCol:nth-child(odd)"), { yPercent: 22 }, { yPercent: -28, duration: 1 }, 0)
        .fromTo(q(".pCol:nth-child(even)"), { yPercent: -30 }, { yPercent: 14, duration: 1 }, 0)
        .fromTo(q(".pName"), { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35 }, 0.1);

      /* 5. las piezas del plano llegan desde afuera y encajan */
      q(".pTile").forEach((el, i) => gsap.from(el, { x: i % 2 ? 240 : -240, y: 90, rotation: i % 2 ? 14 : -14, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: el, scroller, start: "top bottom", end: "top 68%", scrub: 0.6 } }));
      gsap.from(q(".pStar > *"), { y: 60, opacity: 0, stagger: 0.15, ease: "power2.out", scrollTrigger: { trigger: q(".pStar")[0], scroller, start: "top 85%", end: "top 40%", scrub: 0.6 } });
      return () => { scroller.removeEventListener("pointermove", mv); removeEventListener("resize", measure); };
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); size.disconnect(); ctx.revert(); };
  }, [lang, n]);

  return (
    <div className="pv propi" ref={root} key={lang}>
      <section className="pOpen"><div className="pPin">
        <div className="pGlow" aria-hidden />
        <h1 className="sr">{p.name}</h1>
        <div className="pIn"><div className="pZoom" aria-hidden>
          <div className="pFill"><div className="pPic">{mosaic.map((col, i) => <div className="pCol0" key={i}>{[...col, ...col].map((f, k) => <Img key={k} src={`/shots/propi/${f}.jpg`} alt="" />)}</div>)}</div></div>
          <svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet"><defs><mask id="pMask" maskUnits="userSpaceOnUse" x="-300" y="-750" width="1600" height="2000"><rect x="-300" y="-750" width="1600" height="2000" fill="#fff" /><text className="pHole" x="500" y="340" textAnchor="middle" fill="#000">propi</text></mask></defs><rect x="-300" y="-750" width="1600" height="2000" fill="#06170f" mask="url(#pMask)" /></svg>
        </div></div>
        <div className="pChips" aria-hidden>{chips.map((c) => { const k = es ? 0 : 1; return (
          <div className={`pChip ${c.cls}`} key={c.cls}>
            {c.img ? <Img src={`/shots/propi/${c.img}.jpg`} alt="" /> : c.icon && <b>{c.icon}</b>}
            <span><strong>{c.title[k]}</strong><small>{c.sub[k]}</small>{c.bar && <i className="pMeter"><i /></i>}</span>
          </div>); })}</div>
        <div className="pHouse"><Screen shot={cover} alt={p.name} /></div>
        <div className="pIntro"><p>{p.line[lang]}</p>{p.impact && <div className="pImpact"><strong>{p.impact.value[lang]}</strong><span>{p.impact.text[lang]}</span><em>{p.impact.mine[lang]}</em></div>}<small>{p.role[lang]} · {p.period[lang]}</small><span className="pScroll">{es ? "Baja para entrar ↓" : "Scroll to enter ↓"}</span></div>
      </div></section>

      <section className="pLands" aria-label={p.context[lang]}>
        {countries.map((c) => { const name = c[es ? 0 : 1]; return <div className="pLane" key={c[0]} aria-hidden>{[0, 1, 2, 3].map((k) => <span key={k}>{name}</span>)}</div>; })}
        <p>{p.context[lang]}</p>
        {p.url && <a href={p.url} target="_blank" rel="noreferrer">{ui.visit[lang]} ↗</a>}
      </section>

      <section className="pTower" style={{ height: `${n * 70 + 100}cqh` }}><div className="pPin">
        <div className="pBig" aria-hidden key={"b" + floor}>{s.steps[floor].title[lang]}</div>
        <div className="pHead"><h2>{s.tourTitle[lang]}</h2><b className="pCount" key={floor}>{String(floor + 1).padStart(2, "0")}<em>/{n}</em></b></div>
        <div className="pStage">{s.steps.map((step, i) => (
          <figure className="pShot" key={step.id}><div className="pChrome" aria-hidden><i /><i /><i /></div><Screen shot={shots[i]} alt={step.title[lang]} play={floor === i} /></figure>
        ))}</div>
        <div aria-live="polite" aria-atomic="true"><div className="pCap" key={"c" + floor}>
          <h3>{s.steps[floor].title[lang]}</h3><p>{s.steps[floor].text?.[lang]}</p>
          {!!s.steps[floor].tags?.length && <ul className="pTags">{s.steps[floor].tags!.map((g) => <li key={g.es}>{g[lang]}</li>)}</ul>}
        </div></div>
        <div className="pBar2" aria-hidden><i /></div>
      </div></section>

      <section className="pPia"><div className="pPin">
        <div className="pWall" aria-hidden>{[0, 1, 2].map((c) => <div className="pCol" key={c}>{[0, 1, 2, 3].map((r) => { const x = wall[(c * 2 + r) % wall.length]; return x && <Screen key={r} shot={x.shot} alt={x.label} />; })}</div>)}</div>
        <div className="pName"><small>{piaUi.featured[lang]}</small><h2>{pia.name}</h2><p>{pia.line[lang]}</p><p>{ui.myRole[lang]}: <strong>{pia.role[lang]}</strong></p></div>
      </div></section>

      <section className="pModules"><p>{pia.context[lang]}</p><ul>{pia.modules.map((m) => <li key={m.es}>{m[lang]}</li>)}</ul><small>{piaUi.sample[lang]}</small></section>

      <section className="pStar">
        <figure className="pStarPic"><Img src="/shots/propi/rockstar.jpg" alt={es ? "Pin de Propi Rockstar y la nota de Propi en La Prensa Gráfica" : "Propi Rockstar pin and the Propi article in La Prensa Gráfica"} /></figure>
        <div className="pStarTxt">
          <small>{es ? "Reconocimiento · Q2" : "Award · Q2"}</small>
          <h2>Propi Rockstar <b aria-hidden>🤘</b></h2>
          <p>{es ? "Me lo dieron como Fullstack Engineer por el lanzamiento de dos productos que movieron el negocio:" : "Awarded as Fullstack Engineer for launching two products that moved the business:"}</p>
          <ul>
            <li><strong>{es ? "Calculadora de compra" : "Purchase calculator"}</strong>{es ? " — trajo muchísimos leads y se tradujo en ventas." : " — brought in a flood of leads that turned into sales."}</li>
            <li><strong>{es ? "Favoritos" : "Favorites"}</strong>{es ? " — más leads y nos ayudó a conocer mejor a nuestros clientes." : " — more leads, and it helped us understand our clients better."}</li>
          </ul>
        </div>
      </section>

      <section className="pPlan"><dl>{s.facts.filter((f) => f.value).map((f) => <div className="pTile" key={f.label.es}><dt>{f.label[lang]}</dt><dd>{f.value![lang]}</dd></div>)}</dl></section>
    </div>
  );
}
