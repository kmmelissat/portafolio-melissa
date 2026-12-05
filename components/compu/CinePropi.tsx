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

gsap.registerPlugin(ScrollTrigger);

const countries = [["El Salvador", "El Salvador"], ["Guatemala", "Guatemala"], ["Panamá", "Panama"]];

function Screen({ shot, alt, play = false }: { shot?: Shot; alt: string; play?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = video.current; if (!v) return; if (play) v.play().catch(() => {}); else v.pause(); }, [play]);
  if (!shot?.src) return null;
  return shot.video ? <video ref={video} src={shot.src} muted loop playsInline preload="metadata" aria-label={alt} /> : <img src={shot.src} alt={alt} />;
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

      /* 1. la ventana con forma de casa se abre hasta ser la pantalla completa */
      gsap.from(q(".pWord i"), { yPercent: -120, rotation: -12, duration: 1, stagger: 0.08, delay: 0.35, ease: "bounce.out" });
      gsap.from(q(".pHouse"), { yPercent: 100, duration: 1.2, delay: 0.5, ease: "expo.out" });
      scene(".pOpen")
        .fromTo(q(".pHouse"), { clipPath: "polygon(50% 38%, 68% 58%, 68% 100%, 32% 100%, 32% 58%)" }, { clipPath: "polygon(50% -45%, 140% 0%, 100% 100%, 0% 100%, -40% 0%)", duration: 1 }, 0)
        .fromTo(q(".pHouse img"), { scale: 0.36, yPercent: -2 }, { scale: 1, yPercent: 0, duration: 1 }, 0)
        .to(q(".pWord"), { yPercent: -80, opacity: 0, duration: 0.6 }, 0)
        .to(q(".pIntro"), { opacity: 0, duration: 0.25 }, 0)
        .to({}, { duration: 0.2 });

      /* 2. los países cruzan en sentidos opuestos */
      q(".pLane").forEach((el, i) => gsap.fromTo(el, { xPercent: i % 2 ? -45 : 5 }, { xPercent: i % 2 ? 5 : -45, ease: "none", scrollTrigger: { trigger: q(".pLands")[0], scroller, start: "top bottom", end: "bottom top", scrub: 0.5 } }));

      /* 3. cada piso sube y se apoya sobre el anterior */
      const cards = q(".pFloor");
      const tl = scene(".pTower", { onUpdate: (t) => setFloor(Math.min(n - 1, Math.round(t.progress * (n - 1)))) });
      cards.forEach((c, i) => {
        if (!i) return;
        tl.fromTo(c, { yPercent: 115, rotation: i % 2 ? 5 : -5 }, { yPercent: 0, rotation: 0, duration: 1, ease: "power2.out" }, i - 1);
        tl.to(cards[i - 1], { scale: 0.88, yPercent: -7, filter: "brightness(.78)", duration: 1 }, i - 1);
        if (i > 1) tl.to(cards[i - 2], { autoAlpha: 0, duration: 0.5 }, i - 1);
      });

      /* 4. el muro de Pia se endereza y sus columnas se cruzan */
      scene(".pPia")
        .fromTo(q(".pWall"), { rotationX: 48, rotationZ: -24, scale: 1.25 }, { rotationX: 14, rotationZ: -8, scale: 1, duration: 1 }, 0)
        .fromTo(q(".pCol:nth-child(odd)"), { yPercent: 22 }, { yPercent: -28, duration: 1 }, 0)
        .fromTo(q(".pCol:nth-child(even)"), { yPercent: -30 }, { yPercent: 14, duration: 1 }, 0)
        .fromTo(q(".pName"), { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35 }, 0.1);

      /* 5. las piezas del plano llegan desde afuera y encajan */
      q(".pTile").forEach((el, i) => gsap.from(el, { x: i % 2 ? 240 : -240, y: 90, rotation: i % 2 ? 14 : -14, opacity: 0, ease: "power2.out", scrollTrigger: { trigger: el, scroller, start: "top bottom", end: "top 68%", scrub: 0.6 } }));
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); size.disconnect(); ctx.revert(); };
  }, [lang, n]);

  return (
    <div className="pv propi" ref={root} key={lang}>
      <section className="pOpen"><div className="pPin">
        <h1 className="pWord" aria-label={p.name}>{"propi".split("").map((c, i) => <i key={i} aria-hidden>{c}</i>)}</h1>
        <div className="pIntro"><p>{p.line[lang]}</p><small>{p.role[lang]} · {p.period[lang]}</small></div>
        <div className="pHouse"><Screen shot={cover} alt={p.name} /></div>
      </div></section>

      <section className="pLands" aria-label={p.context[lang]}>
        {countries.map((c) => { const name = c[es ? 0 : 1]; return <div className="pLane" key={c[0]} aria-hidden>{[0, 1, 2, 3].map((k) => <span key={k}>{name}</span>)}</div>; })}
        <p>{p.context[lang]}</p>
        {p.url && <a href={p.url} target="_blank" rel="noreferrer">{ui.visit[lang]} ↗</a>}
      </section>

      <section className="pTower" style={{ height: `${n * 85 + 40}cqh` }}><div className="pPin">
        <div className="pHead"><h2>{s.tourTitle[lang]}</h2><b>{es ? "Piso" : "Floor"} {String(floor + 1).padStart(2, "0")}<em>/{n}</em></b></div>
        <div className="pLift" aria-hidden>{s.steps.map((x, i) => <i key={x.id} className={i <= floor ? "on" : ""} />)}</div>
        <div className="pDeck">{s.steps.map((step, i) => (
          <article className={`pFloor tone${i % 4}`} key={step.id}>
            <div><span>{String(i + 1).padStart(2, "0")}</span><h3>{step.title[lang]}</h3><p>{step.text?.[lang]}</p></div>
            <figure><Screen shot={shots[i]} alt={step.title[lang]} play={floor === i} /></figure>
          </article>
        ))}</div>
      </div></section>

      <section className="pPia"><div className="pPin">
        <div className="pWall">{[0, 1, 2].map((c) => <div className="pCol" key={c}>{[0, 1, 2, 3].map((r) => { const x = wall[(c * 2 + r) % wall.length]; return x && <Screen key={r} shot={x.shot} alt={x.label} />; })}</div>)}</div>
        <div className="pName"><small>{piaUi.featured[lang]}</small><h2>{pia.name}</h2><p>{pia.line[lang]}</p><p>{ui.myRole[lang]}: <strong>{pia.role[lang]}</strong></p></div>
      </div></section>

      <section className="pModules"><p>{pia.context[lang]}</p><ul>{pia.modules.map((m) => <li key={m.es}>{m[lang]}</li>)}</ul><small>{piaUi.sample[lang]}</small></section>

      <section className="pPlan"><dl>{s.facts.filter((f) => f.value).map((f) => <div className="pTile" key={f.label.es}><dt>{f.label[lang]}</dt><dd>{f.value![lang]}</dd></div>)}</dl></section>
    </div>
  );
}
