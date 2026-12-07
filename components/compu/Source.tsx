"use client";
/* SourceAI en escenas: cada una queda fija mientras el scroll de la ventana la anima */
import { useEffect, useRef } from "react";
import { Gabarito, Rubik } from "next/font/google";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import type { Shot } from "@/lib/shots";
import "./source.css";
import Img from "@/components/Img";

gsap.registerPlugin(ScrollTrigger);

/* las mismas tipografías de SourceAI */
const head = Gabarito({ subsets: ["latin"], preload: false, variable: "--src-head" });
const body = Rubik({ subsets: ["latin"], preload: false, variable: "--src-body" });

const copy = {
  es: {
    title: ["Un chat en Next.js.", "El cerebro en n8n."],
    appTag: "La app", appTitle: "Lo que construí",
    app: [["chat", "un solo foco", "Empieza vacío", "Un chat limpio con un solo foco: preguntar."], ["convo", "markdown + código", "Respuestas con formato", "Listas, negritas y bloques de código dibujados dentro de la burbuja."], ["convo2", "historial", "Conversaciones guardadas", "Cada chat tiene su título y su historial, con datos de demostración de una empresa ficticia."], ["search", "búsqueda rápida", "Buscar sin salir", "Un modal para encontrar conversaciones sin perder la vista actual."], ["apps", "repos por URL", "Apps e integraciones", "Notion, Confluence, GitHub, GitLab, Jira… y repositorios por URL para dar contexto."], ["home", "acceso temprano", "La landing", "Producto, integraciones, precios y acceso temprano."]],
    one: "Arquitectura", oneTitle: "Cómo viaja una pregunta",
    flow: [["Chat", "React · sesión por conversación"], ["/api/chat", "Route Handler de Next.js"], ["n8n", "Webhook que orquesta la respuesta"], ["Respuesta", "Markdown dibujado en el chat"]],
    two: "La conexión", twoTitle: "Un contrato pequeño con n8n", twoText: "El frontend solo conoce esto. El flujo puede cambiar en n8n sin tocar la interfaz.",
    three: "Decisiones técnicas", threeTitle: "Por qué está armado así",
    tech: [["n8n como backend de IA", "La lógica vive en un flujo separado de la interfaz."], ["Proxy en el servidor", "La URL del webhook queda en una variable de entorno y nunca llega al navegador."], ["Sesión por conversación", "Un UUID en sessionStorage viaja con cada mensaje."], ["Fallos previstos", "Límite de 15 segundos, validación de datos y respuestas 400, 502 y 500 con mensaje."], ["Markdown propio", "Títulos, listas y código sin sumar una librería."]],
    four: "Decisiones de diseño", fourTitle: "Oscuro, lima y directo",
    design: [["Un solo acento", "El lima marca acciones y lo que escribe la persona."], ["Tokens en CSS", "Fondos, textos y bordes salen de variables."], ["Gabarito y Rubik", "Dos familias para títulos y lectura."]],
    five: "La interfaz", fiveTitle: "La landing", video: "La landing de SourceAI, de arriba a abajo", visit: "Visitar SourceAI",
  },
  en: {
    title: ["A Next.js chat.", "The brain lives in n8n."],
    appTag: "The app", appTitle: "What I built",
    app: [["chat", "one focus", "It starts empty", "A clean chat with a single focus: ask."], ["convo", "markdown + code", "Formatted answers", "Lists, bold text and code blocks rendered inside the bubble."], ["convo2", "history", "Saved conversations", "Every chat has its title and history, with demo data from a fictional company."], ["search", "quick search", "Search without leaving", "A modal to find conversations without losing the current view."], ["apps", "repos by URL", "Apps and integrations", "Notion, Confluence, GitHub, GitLab, Jira… and repositories by URL for context."], ["home", "early access", "The landing page", "Product, integrations, pricing and early access."]],
    one: "Architecture", oneTitle: "How a question travels",
    flow: [["Chat", "React · one session per conversation"], ["/api/chat", "Next.js Route Handler"], ["n8n", "Webhook that orchestrates the answer"], ["Answer", "Markdown rendered in the chat"]],
    two: "The connection", twoTitle: "A small contract with n8n", twoText: "This is all the frontend knows. The workflow can change in n8n without touching the interface.",
    three: "Technical decisions", threeTitle: "Why it's built this way",
    tech: [["n8n as the AI backend", "The logic lives in a workflow, apart from the interface."], ["Server-side proxy", "The webhook URL stays in an environment variable and never reaches the browser."], ["One session per conversation", "A UUID in sessionStorage travels with every message."], ["Planned failures", "15 second timeout, input validation and 400, 502 and 500 responses with a message."], ["In-house Markdown", "Headings, lists and code without adding a library."]],
    four: "Design decisions", fourTitle: "Dark, lime and direct",
    design: [["A single accent", "Lime marks actions and what the person writes."], ["CSS tokens", "Backgrounds, text and borders come from variables."], ["Gabarito and Rubik", "Two families for headings and reading."]],
    five: "The interface", fiveTitle: "The landing page", video: "The SourceAI landing page, top to bottom", visit: "Visit SourceAI",
  },
};

const contract = `POST  CHAT_WEBHOOK_URL
{ "message": "…", "sessionId": "uuid" }

200 OK
{ "output": "respuesta en markdown" }`;
const swatches = ["#E6FF4B", "#9EDC3A", "#4B7D1D", "#1A2114", "#0B0F08", "#F5FFE8"];

export default function Source({ video }: { video?: Shot }) {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "sourceai")!;
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }

    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as HTMLElement[];
      const scene = (name: string) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true } });

      /* portada: las letras suben, el stack rebota y al bajar todo se hunde */
      gsap.from(q(".sWord i"), { yPercent: 120, rotation: 8, duration: 1, stagger: 0.05, delay: 0.3, ease: "expo.out" });
      gsap.from(q(".sChips li"), { y: 40, scale: 0.4, opacity: 0, duration: 0.7, stagger: 0.08, delay: 0.9, ease: "back.out(2)" });
      scene(".sHero").to(q(".sHeroBody"), { scale: 0.7, opacity: 0, y: -80 }, 0).to(q(".sGrid"), { scale: 1.8, rotation: 6 }, 0);

      /* la app: un marco de navegador, una pantalla nueva por paso, zoom al detalle y stickers */
      const shots = q(".aShot"), caps = q(".aCap"), tags = q(".aTag2"), frame = q(".aFrame")[0], zoom = q(".aStack")[0];
      gsap.set(shots.slice(1), { clipPath: "inset(0% 100% 0% 0%)" }); gsap.set(caps, { opacity: 0 }); gsap.set(tags, { scale: 0 });
      const app = scene(".sApp");
      caps.forEach((cap, i) => {
        if (i) app.to(shots[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power2.inOut" }, i - 0.1).to(caps[i - 1], { y: -36, opacity: 0, duration: 0.3, ease: "power2.in" }, i - 0.25).to(tags[i - 1], { scale: 0, rotation: 40, duration: 0.25, ease: "power2.in" }, i - 0.25);
        app.to(frame, { rotationY: (i % 2 ? -1 : 1) * 8, rotationX: 4, duration: 0.7, ease: "power2.inOut" }, i ? i - 0.2 : 0)
          .fromTo(cap, { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "back.out(1.6)" }, i ? i + 0.1 : 0.05)
          .fromTo(tags[i], { scale: 0, rotation: -40 }, { scale: 1, rotation: i % 2 ? -6 : 6, duration: 0.5, ease: "back.out(3.2)" }, i + 0.3)
          .to(q(".aBar i"), { scaleX: (i + 1) / caps.length, duration: 0.5 }, i)
          .to({}, { duration: 0.35 }, i + 0.7);
      });
      app.to(zoom, { scale: 1.9, transformOrigin: "62% 64%", duration: 0.35, ease: "power2.inOut" }, 1.2).to(zoom, { scale: 1, duration: 0.3, ease: "power2.inOut" }, 1.62);
      app.to(frame, { rotationY: 0, rotationX: 0, duration: 0.5 }, caps.length - 0.1).to({}, { duration: 0.4 });

      /* flujo: el pulso recorre el cable y enciende cada nodo */
      const flow = scene(".sFlow").fromTo(q(".sWire i"), { scaleX: 0 }, { scaleX: 1, duration: 3 }, 0).fromTo(q(".sPulse"), { left: "0%" }, { left: "100%", duration: 3 }, 0);
      q(".sNode").forEach((el, i) => flow.fromTo(el, { opacity: 0.25, scale: 0.82, y: i % 2 ? 40 : -40 }, { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(2)" }, Math.max(0, i - 0.2)));
      flow.to({}, { duration: 0.4 });

      /* contrato: la ventana gira hacia el frente y el código se escribe línea por línea */
      scene(".sApi")
        .fromTo(q(".sTerm"), { rotationY: -38, rotationX: 18, scale: 0.75 }, { rotationY: 0, rotationX: 0, scale: 1, duration: 1 }, 0)
        .fromTo(q(".sLine"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.35, stagger: 0.3 }, 0.4)
        .to({}, { duration: 0.4 });

      /* decisiones: las tarjetas caen una encima de otra */
      const deck = scene(".sDeck");
      q(".sCard").forEach((el, i) => { if (i) deck.fromTo(el, { yPercent: 170, rotation: 14 }, { yPercent: 0, rotation: (i - 2) * 2.5, duration: 1 }, i - 1).to(q(".sCard").slice(0, i), { scale: "-=0.045", y: "-=20", duration: 1 }, i - 1); });
      deck.to({}, { duration: 0.5 });

      /* diseño: las franjas de color se abren */
      scene(".sColor")
        .fromTo(q(".sBand"), { scaleY: 0 }, { scaleY: 1, duration: 0.5, stagger: 0.12 }, 0)
        .fromTo(q(".sType"), { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6 }, 0.7)
        .fromTo(q(".sRules li"), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.2 }, 1.1)
        .to({}, { duration: 0.4 });

      /* cierre: la pantalla se levanta */
      gsap.fromTo(q(".sScreen"), { rotationX: 55, scale: 0.7, y: 120 }, { rotationX: 0, scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: q(".sEnd")[0], scroller, start: "top bottom", end: "top top", scrub: 0.7 } });
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    return () => { size.disconnect(); ctx.revert(); };
  }, [lang]);

  /* la rejilla y el brillo siguen al puntero */
  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - b.left}px`); e.currentTarget.style.setProperty("--my", `${e.clientY - b.top}px`);
  };
  const words = (text: string) => text.split(" ").map((w, i) => <span className="sWord" key={i} aria-hidden><i>{w}</i> </span>);

  return (
    <div className={`pv src ${head.variable} ${body.variable}`} ref={root} key={lang}>
      <section className="sHero"><div className="sPin" onPointerMove={follow}>
        <div className="sGrid" aria-hidden />
        <div className="sHeroBody">
          <p className="sTag">{p.name} · {p.role[lang]} · {p.period[lang]}</p>
          <h1 aria-label={c.title.join(" ")}><span>{words(c.title[0])}</span><em>{words(c.title[1])}</em></h1>
          <ul className="sChips" aria-label={ui.stack[lang]}>{p.stack.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div></section>

      <section className="sApp"><div className="sPin">
        <p className="sTag">{c.appTag}</p><h2>{c.appTitle}</h2>
        <div className="aFrame">
          <div className="aBar2" aria-hidden><i /><i /><i /><span>sourceai</span></div>
          <div className="aStack">{c.app.map(([shot], i) => <Img key={shot} className="aShot" src={`/shots/sourceai/${shot}.jpg`} alt={i === 0 ? c.appTitle : ""} />)}</div>
          {c.app.map(([, tag], i) => <b key={tag} className={`aTag2 ${i % 2 ? "l" : "r"}`}>{tag}</b>)}
        </div>
        <div className="aCaps">{c.app.map(([shot, , title, text]) => <div className="aCap" key={shot}><strong>{title}</strong><small>{text}</small></div>)}</div>
        <div className="aBar" aria-hidden><i /></div>
      </div></section>

      <section className="sFlow"><div className="sPin">
        <p className="sTag">{c.one}</p><h2>{c.oneTitle}</h2>
        <div className="sCanvas">
          <div className="sWire" aria-hidden><i /><b className="sPulse" /></div>
          <ol>{c.flow.map(([name, text], i) => <li className={`sNode ${name === "n8n" ? "key" : ""}`} key={name}><b aria-hidden>{["💬", "▲", "⚡", "✦"][i]}</b><strong>{name}</strong><small>{text}</small></li>)}</ol>
        </div>
      </div></section>

      <section className="sApi"><div className="sPin">
        <p className="sTag">{c.two}</p><h2>{c.twoTitle}</h2>
        <div className="sTerm"><div aria-hidden><i /><i /><i /></div><pre><code>{contract.split("\n").map((l, i) => <span className="sLine" key={i}>{l || " "}</span>)}</code></pre></div>
        <p>{c.twoText}</p>
      </div></section>

      <section className="sDeck"><div className="sPin">
        <p className="sTag">{c.three}</p><h2>{c.threeTitle}</h2>
        <ul>{c.tech.map(([name, text], i) => <li className="sCard" key={name}><b>0{i + 1}</b><strong>{name}</strong><p>{text}</p></li>)}</ul>
      </div></section>

      <section className="sColor"><div className="sPin">
        <div className="sBands" aria-hidden>{swatches.map((x) => <div className="sBand" key={x} style={{ background: x }}><span>{x}</span></div>)}</div>
        <div className="sBoard">
          <p className="sTag">{c.four}</p><h2>{c.fourTitle}</h2>
          <p className="sType" aria-hidden>Aa</p>
          <ul className="sRules">{c.design.map(([name, text]) => <li key={name}><strong>{name}</strong><small>{text}</small></li>)}</ul>
        </div>
      </div></section>

      <section className="sEnd">
        <p className="sTag">{c.five}</p><h2>{c.fiveTitle}</h2>
        {video?.src && <figure className="sScreen"><video src={video.src} autoPlay muted loop playsInline controls aria-label={c.video} /></figure>}
        <a href={p.url} target="_blank" rel="noreferrer">{c.visit} ↗</a>
      </section>
    </div>
  );
}
