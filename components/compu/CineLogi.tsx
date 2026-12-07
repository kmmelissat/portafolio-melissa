"use client";
/* LogiTrack como un viaje: la ruta se dibuja con el scroll, cada función es una parada y un desvío dispara la alerta */
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import "./logi.css";

gsap.registerPlugin(ScrollTrigger);

const copy = {
  es: { scroll: "Deslizá", stops: "Cada parada, una función", stop: "Parada", planned: "Ruta programada", actual: "Ruta real", alert: "Desvío no autorizado", alertText: "El vehículo salió de la ruta. La API lo detecta y lo registra.", fleet: "En la flota", code: "Ver el código en GitHub", only: "Solo backend: el código y la documentación de la API viven en GitHub." },
  en: { scroll: "Scroll", stops: "Every stop, a feature", stop: "Stop", planned: "Scheduled route", actual: "Actual route", alert: "Unauthorized deviation", alertText: "The vehicle left its route. The API detects it and logs it.", fleet: "In the fleet", code: "View the code on GitHub", only: "Backend only: the code and the API docs live on GitHub." },
};

/* ruta del hero y rutas de la escena del desvío */
const HERO = "M40 470C160 470 190 330 320 330S470 460 600 400 760 190 960 210";
const PLAN = "M60 300C240 300 320 300 500 300S760 300 940 300";
const REAL = "M60 300C240 300 320 300 440 300 520 300 560 420 650 440S820 440 940 440";

function Truck() {
  return (
    <svg viewBox="0 0 64 40" width="64" height="40" aria-hidden>
      <rect x="2" y="6" width="38" height="22" rx="4" fill="#e6f2ff" />
      <path d="M40 12h12l9 9v7H40Z" fill="#7dd3fc" />
      <path d="M45 15h6l5 6h-11Z" fill="#14286e" />
      <rect x="6" y="11" width="14" height="3" rx="1.5" fill="#3b82f6" />
      <rect x="6" y="17" width="22" height="2" rx="1" fill="#3b82f655" />
      <circle cx="16" cy="30" r="5.5" fill="#0b1633" stroke="#e6f2ff" strokeWidth="2" />
      <circle cx="48" cy="30" r="5.5" fill="#0b1633" stroke="#e6f2ff" strokeWidth="2" />
    </svg>
  );
}

export default function CineLogi() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "logitrack")!;
  const root = useRef<HTMLDivElement>(null);
  const n = p.did.length;

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }
    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as SVGGeometryElement[] & HTMLElement[];
      const scene = (name: string) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true } });
      /* pone un marcador sobre un punto de la ruta, y lo gira hacia donde va */
      const follow = (path: SVGGeometryElement, el: SVGGElement | HTMLElement, t: number, scale = 1) => {
        const L = path.getTotalLength(), a = path.getPointAtLength(L * t), b = path.getPointAtLength(Math.min(L, L * t + 2));
        gsap.set(el, { x: a.x, y: a.y, rotation: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, scale, transformOrigin: "0 0" });
      };

      /* 1. el título sube, la ruta se dibuja y el camión la recorre */
      gsap.from(q(".lWord i"), { yPercent: 115, duration: 1.1, stagger: 0.05, delay: 0.3, ease: "expo.out" });
      const hero = q(".lHeroRoute")[0], heroTruck = q(".lHeroTruck")[0] as unknown as SVGGElement, prog = { t: 0 };
      gsap.set(hero, { strokeDasharray: 1, strokeDashoffset: 1 });
      follow(hero, heroTruck, 0, 1.8);
      scene(".lHero")
        .to(hero, { strokeDashoffset: 0, duration: 1 }, 0)
        .to(prog, { t: 1, duration: 1, onUpdate: () => follow(hero, heroTruck, prog.t, 1.8) }, 0)
        .to(q(".lLead"), { y: -50, opacity: 0, duration: 0.4 }, 0.15)
        .to(q(".lScroll"), { opacity: 0, duration: 0.1 }, 0)
        .to(q(".lGrid"), { backgroundPositionX: -300, backgroundPositionY: 120, duration: 1 }, 0)
        .to(q(".lPing"), { opacity: 1, scale: 1, duration: 0.2 }, 0.92);

      /* 2. las paradas pasan de lado */
      const rail = q(".lRail")[0] as unknown as HTMLElement;
      scene(".lStops")
        .to(rail, { x: () => -(rail.scrollWidth - scroller.clientWidth), duration: 1 }, 0)
        .fromTo(q(".lDot"), { left: "0%" }, { left: "100%", duration: 1 }, 0)
        .fromTo(q(".lTrail"), { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);

      /* 3. el camión se sale de la ruta y salta la alerta */
      const real = q(".lReal")[0], mark = q(".lCar")[0] as unknown as SVGGElement, p2 = { t: 0 };
      gsap.set(real, { strokeDasharray: 1, strokeDashoffset: 1 });
      follow(real, mark, 0, 1.6);
      scene(".lDrift")
        .to(real, { strokeDashoffset: 0, duration: 1 }, 0)
        .to(p2, { t: 1, duration: 1, onUpdate: () => follow(real, mark, p2.t, 1.6) }, 0)
        .fromTo(q(".lAlert"), { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.18, ease: "back.out(2)" }, 0.5)
        .fromTo(q(".lWarn"), { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.15, transformOrigin: "50% 50%", ease: "back.out(3)" }, 0.5)
        .to({}, { duration: 0.35 });

      /* 4. la flota llega */
      gsap.from(q(".lFleet li"), { y: 40, opacity: 0, duration: 0.7, stagger: 0.06, ease: "power3.out", scrollTrigger: { trigger: q(".lEnd")[0], scroller, start: "top 65%" } });
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); size.disconnect(); ctx.revert(); };
  }, [lang]);

  return (
    <div className="pv logi" ref={root} key={lang}>
      <section className="lHero"><div className="lPin">
        <i className="lGrid" aria-hidden />
        <h1 className="lWord" aria-label={p.name}>{p.name.split("").map((ch, i) => <span key={i} aria-hidden><i>{ch}</i></span>)}</h1>
        <div className="lLead"><p>{p.line[lang]}</p><small>{p.role[lang]} · {p.period[lang]}</small></div>
        <svg className="lMap" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMax meet" aria-hidden>
          <path d={HERO} pathLength={1} className="lHeroGhost" />
          <path d={HERO} pathLength={1} className="lHeroRoute" />
          <circle cx="40" cy="470" r="9" className="lOrigin" />
          <g className="lPing"><circle cx="960" cy="210" r="26" /><circle cx="960" cy="210" r="9" /></g>
          <g className="lHeroTruck"><g transform="translate(-32 -34) scale(1)"><Truck /></g></g>
        </svg>
        <span className="lScroll" aria-hidden>{c.scroll} ↓</span>
      </div></section>

      <p className="lContext">{p.context[lang]}</p>

      <section className="lStops" style={{ height: `${n * 85 + 80}cqh` }}><div className="lPin">
        <h2>{c.stops}</h2>
        <div className="lRail">{p.did.map((d, i) => (
          <div className="lStop" key={i}>
            <span>{c.stop}</span><b>{String(i + 1).padStart(2, "0")}</b>
            <p>{d[lang]}</p>
          </div>
        ))}</div>
        <div className="lLine" aria-hidden><i className="lTrail" /><i className="lDot" /></div>
      </div></section>

      <section className="lDrift"><div className="lPin">
        <svg className="lMap lMapWide" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid meet" aria-hidden>
          <path d={PLAN} className="lPlan" />
          <path d={REAL} pathLength={1} className="lReal" />
          <circle cx="60" cy="300" r="9" className="lOrigin" />
          <circle cx="940" cy="300" r="9" className="lDest" />
          <g className="lWarn"><circle cx="560" cy="420" r="30" /><path d="M560 404v20M560 432v2" /></g>
          <g className="lCar"><g transform="translate(-32 -34) scale(1)"><Truck /></g></g>
        </svg>
        <div className="lKey" aria-hidden><span className="plan">{c.planned}</span><span className="real">{c.actual}</span></div>
        <div className="lAlert" role="status"><b>{c.alert}</b><p>{c.alertText}</p></div>
      </div></section>

      <section className="lEnd">
        <h2>{c.fleet}</h2>
        <ul className="lFleet" aria-label={ui.stack[lang]}>{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        <p>{c.only}</p>
        <a href={p.url} target="_blank" rel="noopener noreferrer">{c.code} ↗</a>
      </section>
    </div>
  );
}
