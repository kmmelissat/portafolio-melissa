"use client";
/* Pollo Campero como un pedido: un ticket cae y viaja por los servicios; cada paso del scroll explica una decisión */
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import "./campero.css";

gsap.registerPlugin(ScrollTrigger);

const copy = {
  es: { scroll: "Deslizá", order: "Pedido", total: "Total", flow: "El recorrido de un pedido", step: "Paso", stack: "En la cocina", code: "Ver el código en GitHub", only: "Solo backend: el código vive en GitHub.", ok: "Listo", items: ["1× Combo familiar", "2× Papas", "1× Gaseosa"] },
  en: { scroll: "Scroll", order: "Order", total: "Total", flow: "The journey of an order", step: "Step", stack: "In the kitchen", code: "View the code on GitHub", only: "Backend only: the code lives on GitHub.", ok: "Done", items: ["1× Family combo", "2× Fries", "1× Soda"] },
};

/* nodos del diagrama (viewBox 1000×520) y el camino que recorre el paquete */
const nodes = [
  { id: "client", x: 90, y: 260, label: "Cliente", sub: "HTTP" },
  { id: "menu", x: 330, y: 90, label: "Menú", sub: "service" },
  { id: "orders", x: 330, y: 260, label: "Pedidos", sub: "×2 pods" },
  { id: "db", x: 590, y: 150, label: "Primaria", sub: "PostgreSQL" },
  { id: "replica", x: 860, y: 150, label: "Réplica", sub: "lectura" },
  { id: "mq", x: 590, y: 380, label: "RabbitMQ", sub: "eventos" },
  { id: "notify", x: 860, y: 380, label: "Notificaciones", sub: "service" },
];
const links: [string, string][] = [["client", "orders"], ["orders", "menu"], ["orders", "db"], ["db", "replica"], ["orders", "mq"], ["mq", "notify"]];
/* de qué nodos prende cada paso (los 4 de p.did) */
const stepNodes = [["menu", "orders", "notify"], ["db", "replica"], ["mq", "notify"], ["client", "orders"]];
const path = ["client", "orders", "db", "replica", "orders", "mq", "notify"];
const at = (id: string) => nodes.find((n) => n.id === id)!;

function Bird() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <g transform="rotate(-38 50 50)" fill="#fff4e0"><ellipse cx="50" cy="38" rx="22" ry="26" /><path d="M42 60h16l-3 20h-10z" /><circle cx="40" cy="84" r="6.5" /><circle cx="60" cy="84" r="6.5" /></g>
    </svg>
  );
}

export default function CineCampero() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "pollo-campero")!;
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }
    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as HTMLElement[];
      const scene = (name: string) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.8, invalidateOnRefresh: true } });

      /* 1. el ticket cae, se imprime línea por línea y sube mientras el título se va */
      gsap.from(q(".cmpWord i"), { yPercent: 115, duration: 1.1, stagger: 0.04, delay: 0.3, ease: "expo.out" });
      gsap.from(q(".cmpTicket"), { y: () => -scroller.clientHeight, rotation: -8, duration: 1.2, delay: 0.5, ease: "bounce.out" });
      scene(".cmpHero")
        .to(q(".cmpTicket"), { y: () => -scroller.clientHeight * 0.18, rotation: 4, scale: 0.9, duration: 1 }, 0)
        .fromTo(q(".cmpTicket li"), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.2, stagger: 0.15 }, 0.1)
        .fromTo(q(".cmpStamp"), { opacity: 0, scale: 2.4, rotation: -30 }, { opacity: 1, scale: 1, rotation: -12, duration: 0.15, ease: "back.out(2)" }, 0.75)
        .to(q(".cmpLead"), { y: -50, opacity: 0, duration: 0.4 }, 0.1)
        .to(q(".cmpRays"), { rotation: 90, duration: 1 }, 0);

      /* 2. el paquete recorre el diagrama; los nodos se encienden y el texto cambia con cada tramo */
      const pkt = q(".cmpPacket")[0], labels = q(".cmpCap"), steps = stepNodes.length;
      const tl = scene(".cmpFlow");
      const pt = (id: string) => ({ x: at(id).x, y: at(id).y });
      gsap.set(pkt, { ...pt("client") });
      path.slice(1).forEach((id, i) => tl.to(pkt, { ...pt(id), duration: 1 }, i));
      const total = path.length - 1;
      tl.to(q(".cmpLink"), { opacity: 1, stagger: { each: total / links.length, from: "start" }, duration: 0.3 }, 0);
      nodes.forEach((n) => {
        const first = path.indexOf(n.id), inStep = stepNodes.findIndex((s) => s.includes(n.id));
        tl.fromTo(q(`.cmpNode[data-id=${n.id}]`), { opacity: 0.25 }, { opacity: 1, duration: 0.25 }, Math.max(0, (first < 0 ? inStep : first) - 0.4) * (total / total));
      });
      gsap.set(labels, { opacity: 0, y: 24 });
      labels.forEach((el, i) => {
        const a = (i / steps) * total, b = ((i + 1) / steps) * total;
        tl.to(el, { opacity: 1, y: 0, duration: 0.25 }, a + 0.02);
        if (i < steps - 1) tl.to(el, { opacity: 0, y: -24, duration: 0.25 }, b - 0.3);
      });
      tl.fromTo(q(".cmpPodTwin"), { opacity: 0, x: 12, y: 12 }, { opacity: 1, x: 0, y: 0, duration: 0.3, ease: "back.out(2)" }, 0.6);

      /* 3. cierre */
      gsap.from(q(".cmpChips li"), { y: -160, rotation: () => gsap.utils.random(-30, 30), opacity: 0, duration: 0.8, stagger: 0.06, ease: "bounce.out", scrollTrigger: { trigger: q(".cmpEnd")[0], scroller, start: "top 60%" } });
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); size.disconnect(); ctx.revert(); };
  }, [lang]);

  return (
    <div className="pv campero" ref={root} key={lang}>
      <section className="cmpHero"><div className="cmpPin">
        <i className="cmpRays" aria-hidden />
        <h1 className="cmpWord" aria-label={p.name}>{p.name.split(" ").map((w, j) => <span className="cmpW" key={j} aria-hidden>{w.split("").map((ch, i) => <span key={i}><i>{ch}</i></span>)}</span>)}</h1>
        <div className="cmpLead"><p>{p.line[lang]}</p><small>{p.role[lang]} · {p.period[lang]}</small></div>
        <div className="cmpTicket" aria-hidden>
          <header><Bird /><b>{c.order} #0042</b></header>
          <ul>{c.items.map((x) => <li key={x}>{x}</li>)}</ul>
          <footer><span>{c.total}</span><b>$18.50</b></footer>
          <i className="cmpStamp">{c.ok}</i>
        </div>
      </div></section>

      <p className="cmpContext">{p.context[lang]}</p>

      <section className="cmpFlow"><div className="cmpPin">
        <h2>{c.flow}</h2>
        <svg className="cmpMap" viewBox="0 40 960 390" preserveAspectRatio="xMidYMid meet" aria-hidden>
          {links.map(([a, b]) => <line className="cmpLink" key={a + b} x1={at(a).x} y1={at(a).y} x2={at(b).x} y2={at(b).y} />)}
          {nodes.map((n) => (
            <g className="cmpNode" data-id={n.id} key={n.id} transform={`translate(${n.x} ${n.y})`}>
              {n.id === "orders" && <rect className="cmpPodTwin" x="-92" y="-46" width="164" height="72" rx="18" />}
              <rect x="-82" y="-36" width="164" height="72" rx="18" />
              <text y="-4" textAnchor="middle" className="t1">{n.label}</text>
              <text y="18" textAnchor="middle" className="t2">{n.sub}</text>
              {n.id === "orders" && null}
            </g>
          ))}
          <g className="cmpPacket"><circle r="16" /><circle r="7" /></g>
        </svg>
        <div className="cmpCaps">{p.did.map((d, i) => <p className="cmpCap" key={i}><b>{c.step} {String(i + 1).padStart(2, "0")}</b>{d[lang]}</p>)}</div>
      </div></section>

      <section className="cmpEnd">
        <h2>{c.stack}</h2>
        <ul className="cmpChips" aria-label={ui.stack[lang]}>{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        <p>{c.only}</p>
        <a href={p.url} target="_blank" rel="noopener noreferrer">{c.code} ↗</a>
      </section>
    </div>
  );
}
