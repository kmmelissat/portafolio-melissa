"use client";
/* Boxful como un envío: la caja recorre la pantalla, cada funcionalidad es una guía y las reglas se prueban a mano */
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import "./boxful.css";

gsap.registerPlugin(ScrollTrigger);

const copy = {
  es: {
    guides: "Lo que viajó conmigo", guide: "Guía",
    rules: "Probá las reglas", sample: "Demo ilustrativa hecha para este portafolio, no es la interfaz de Boxful.",
    perm: "El usuario tiene permiso", country: "El país lo permite", open: "Ship by Link disponible", closed: "Ship by Link bloqueado",
    service: "Servicio", place: "País", collectOn: "Collect disponible", collectOff: "Collect no disponible", other: "Otro",
    stack: "Dentro de la caja", top: "en commits del equipo", zoom: "Ampliar", close: "Cerrar", commits: "commits, sin contar merges. GitHub, a febrero de 2026.", shotsNote: "Capturas de mi informe de experiencia profesional.",
  },
  en: {
    guides: "What shipped with me", guide: "Waybill",
    rules: "Try the rules", sample: "Illustrative demo made for this portfolio, not Boxful's interface.",
    perm: "The user has permission", country: "The country allows it", open: "Ship by Link available", closed: "Ship by Link blocked",
    service: "Service", place: "Country", collectOn: "Collect available", collectOff: "Collect unavailable", other: "Other",
    stack: "Inside the box", top: "in team commits", zoom: "Enlarge", close: "Close", commits: "commits, excluding merges. GitHub, as of February 2026.", shotsNote: "Screenshots from my professional experience report.",
  },
};

function Box() {
  return <svg viewBox="0 0 120 120" aria-hidden><path d="M60 8 110 34 60 60 10 34Z" fill="#ffc9a3" /><path d="M10 34 60 60v54L10 88Z" fill="#e8935f" /><path d="M110 34 60 60v54l50-26Z" fill="#c96f3f" /><path d="M35 21 85 47v20l-10-5V52L25 26Z" fill="#ff6139" /></svg>;
}

/* capturas en public/shots/boxful, en el mismo orden que p.did */
const pics: string[][] = [["links"], ["entregas", "agencia"], ["mapa"], ["shopify", "webinar"], ["creditos"], [], [], [], ["couriers"]];

export default function CineBoxful() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "boxful")!;
  const root = useRef<HTMLDivElement>(null);
  const [perm, setPerm] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [express, setExpress] = useState(true);
  const [sv, setSv] = useState(true);
  const [zoom, setZoom] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (zoom) dialog.current?.showModal(); }, [zoom]);
  const link = perm && allowed, collect = express && sv;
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
      scene(".bHero")
        .to(q(".bBox"), { x: () => scroller.clientWidth * 0.75, rotation: 18, duration: 1, ease: "power2.in" }, 0)
        .fromTo(q(".bRoad"), { backgroundPositionX: 0 }, { backgroundPositionX: -600, duration: 1 }, 0)
        .to(q(".bLead"), { y: -60, opacity: 0, duration: 0.5 }, 0.4);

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

  const toggle = (label: string, on: boolean, set: (v: boolean) => void) => <button className="bSwitch" role="switch" aria-checked={on} onClick={() => set(!on)}><span>{label}</span><i aria-hidden /></button>;
  const pick = (label: string, options: [string, string], first: boolean, set: (v: boolean) => void) => <div className="bPick" role="group" aria-label={label}><span>{label}</span>{options.map((o, i) => <button key={o} aria-pressed={first === !i} onClick={() => set(!i)}>{o}</button>)}</div>;

  return (
    <div className="pv boxful" ref={root} key={lang}>
      <section className="bHero"><div className="bPin">
        <h1 className="bMark"><img src="/compu/boxful-wordmark.svg" alt={p.name} /></h1>
        <div className="bLead"><p>{p.line[lang]}</p><small>{p.role[lang]} · {p.period[lang]}</small></div>
        <div className="bBox"><div className="bDrop"><Box /></div></div>
        <div className="bRoad" aria-hidden />
      </div></section>

      <p className="bContext">{p.context[lang]}</p>

      <section className="bShip"><div className="bPin">
        <h2>{c.guides}</h2>
        <div className="bRail">{guides.map((g, i) => (
          <div className={`bLabel ${pics[i]?.length ? "wide" : ""}`} key={g.name}>
            <div className="bCode"><span>{c.guide}</span><b>{String(i + 1).padStart(2, "0")}/{String(guides.length).padStart(2, "0")}</b></div>
            <div className="bText"><h3>{g.name}</h3><p>{g.text[0].toUpperCase() + g.text.slice(1)}</p></div>
            {pics[i]?.length > 0 && <figure className={pics[i].length > 1 ? "two" : ""}>{pics[i].map((f) => <button key={f} onClick={() => setZoom(f)} aria-label={`${c.zoom}: ${g.name}`}><img src={`/shots/boxful/${f}.png`} alt={g.name} /></button>)}</figure>}<i aria-hidden />
          </div>
        ))}</div>
        <div className="bRoute" aria-hidden><div className="bTruck"><Box /></div></div>
      </div></section>

      <section className="bRules">
        <h2>{c.rules}</h2>
        <div>
          <div className="bRule">
            <h3>Ship by Link</h3>
            {toggle(c.perm, perm, setPerm)}{toggle(c.country, allowed, setAllowed)}
            <code>country.shipByLinkAllowed = {String(allowed)}</code>
            <output className={link ? "ok" : ""}>{link ? "✓ " + c.open : "✕ " + c.closed}</output>
          </div>
          <div className="bRule">
            <h3>Collect</h3>
            {pick(c.service, ["Express", c.other], express, setExpress)}{pick(c.place, ["El Salvador", c.other], sv, setSv)}
            <output className={collect ? "ok" : ""}>{collect ? "✓ " + c.collectOn : "✕ " + c.collectOff}</output>
          </div>
        </div>
        <small>{c.sample}</small>
      </section>

      <section className="bTop">
        <b>#1</b><h2>{c.top}</h2>
        <p><strong>{lang === "es" ? "1.239" : "1,239"}</strong> {c.commits}</p>
        <small>{c.shotsNote}</small>
      </section>

      <section className="bInside"><h2>{c.stack}</h2><ul className="bChips" aria-label={ui.stack[lang]}>{p.stack.map((s) => <li key={s}>{s}</li>)}</ul></section>

      {zoom && <dialog className="bZoom" ref={dialog} onClose={() => setZoom("")} onClick={() => dialog.current?.close()}><img src={`/shots/boxful/${zoom}.png`} alt="" /><button autoFocus>{c.close}</button></dialog>}
    </div>
  );
}
