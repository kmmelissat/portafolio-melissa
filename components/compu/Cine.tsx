"use client";
/* Página "de cine": cada escena queda fija mientras el scroll de la ventana la va revelando */
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import { stories } from "@/lib/stories";
import type { Shot } from "@/lib/shots";
import "./cine.css";
import Img from "@/components/Img";

gsap.registerPlugin(ScrollTrigger);

/* cortes de la portada, en % desde arriba y desde abajo */
const slices = [[0, 89], [11, 57], [44, 0]];

export default function Cine({ slug, cover, shots }: { slug: string; cover: Shot; shots: Shot[] }) {
  const { lang } = useLang();
  const p = projects.find((x) => x.slug === slug)!, s = stories[slug];
  const root = useRef<HTMLDivElement>(null);
  const views = s.steps.map((step, i) => ({ step, shot: shots[i] })).slice(1);
  const layerNames = lang === "es" ? ["Período", "Indicadores", "Composición"] : ["Period", "Indicators", "Breakdown"];

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }
    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as HTMLElement[];
      const scene = (name: string) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true } });

      /* 1. el título se abre y la pantalla se levanta hasta llenar la ventana */
      gsap.from(q(".cWord i"), { yPercent: 110, duration: 1.1, stagger: 0.07, delay: 0.35, ease: "expo.out" });
      scene(".cOpen")
        .fromTo(q(".cDevice"), { rotationX: 62, scale: 0.66, yPercent: 46 }, { rotationX: 0, scale: 1, yPercent: 0, duration: 1 }, 0)
        .to(q(".cWord"), { scale: 1.7, yPercent: -60, opacity: 0, duration: 0.7 }, 0)
        .to(q(".cLead"), { opacity: 0, y: -40, duration: 0.3 }, 0)
        .to(q(".cShine"), { xPercent: 260, duration: 0.6 }, 0.5)
        .to({}, { duration: 0.25 });

      /* 2. la frase se enciende palabra por palabra */
      scene(".cSay").fromTo(q(".cSay span"), { opacity: 0.1 }, { opacity: 1, stagger: 0.1 });

      /* 3. la pantalla se desarma en capas */
      const tl = scene(".cSplit")
        .fromTo(q(".cStack"), { rotationX: 0, rotationZ: 0, scale: 1 }, { rotationX: 52, rotationZ: -32, scale: 0.68, duration: 1 }, 0);
      q(".cSlice").forEach((el, i) => tl.to(el, { z: (1 - i) * 115, duration: 1 }, 0.5));
      q(".cTag").forEach((el, i) => tl.fromTo(el, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.3 }, 0.9 + i * 0.25));
      tl.to({}, { duration: 0.5 });

      /* 4. las vistas pasan en horizontal, girando como en un carrusel */
      const rail = q(".cRail")[0], cards = q(".cCard");
      const turn = () => cards.forEach((c) => {
        const b = c.getBoundingClientRect(), w = scroller.getBoundingClientRect(), d = gsap.utils.clamp(-1, 1, (b.left + b.width / 2 - w.left - w.width / 2) / w.width);
        gsap.set(c.firstElementChild, { rotationY: d * -34, scale: 1 - Math.abs(d) * 0.18, transformPerspective: 1400 });
        gsap.set(c.querySelector("h3"), { x: d * 220 });
      });
      scene(".cSlide").to(rail, { x: () => -(rail.scrollWidth - scroller.clientWidth), onUpdate: turn });
      turn();

      /* 5. cierre */
      q(".cEnd dl > div").forEach((el) => gsap.from(el, { y: 70, opacity: 0, ease: "power3.out", scrollTrigger: { trigger: el, scroller, start: "top 95%", end: "top 70%", scrub: 0.6 } }));
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); size.disconnect(); ctx.revert(); };
  }, [lang]);

  return (
    <div className="pv cine" ref={root} key={lang}>
      <section className="cOpen"><div className="cPin">
        <h1 className="cWord" aria-label={p.name}>{"VOGUE".split("").map((c, i) => <span key={i} aria-hidden><i>{c}</i></span>)}</h1>
        <div className="cLead"><p>{p.line[lang]}</p><small>{p.role[lang]} · {p.period[lang]}</small></div>
        <div className="cDevice">{cover.src && <Img src={cover.src} alt={p.name} />}<i className="cShine" aria-hidden /></div>
      </div></section>

      <section className="cSay"><div className="cPin"><p aria-label={p.context[lang]}>{p.context[lang].split(" ").map((w, i) => <span key={i} aria-hidden>{w} </span>)}</p></div></section>

      <section className="cSplit"><div className="cPin">
        <ul>{layerNames.map((n, i) => <li className="cTag" key={n}><b>0{i + 1}</b>{n}</li>)}</ul>
        <div className="cStack" aria-hidden>{slices.map(([top, bottom]) => <div className="cSlice" key={top}>{cover.src && <Img src={cover.src} alt="" style={{ clipPath: `inset(${top}% 0 ${bottom}% 0 round 10px)` }} />}</div>)}</div>
      </div></section>

      <section className="cSlide" style={{ height: `${views.length * 90}cqh` }}><div className="cPin">
        <div className="cRail">{views.map(({ step, shot }) => (
          <article className="cCard" key={step.id}>
            <div>{shot?.src && <Img src={shot.src} alt={step.title[lang]} />}</div>
            <h3>{step.title[lang]}</h3><p>{step.text?.[lang]}</p>
          </article>
        ))}</div>
      </div></section>

      <section className="cEnd">
        <dl>{s.facts.map((f) => <div key={f.label.es}><dt>{f.label[lang]}</dt><dd>{f.value?.[lang]}</dd></div>)}</dl>
        <p>{s.note?.[lang]}</p><p className="sr">{ui.stack[lang]}</p>
      </section>
    </div>
  );
}
