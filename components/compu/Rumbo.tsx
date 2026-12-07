"use client";
/* Rumbo en escenas: cada una queda fija y el scroll de la ventana la anima (teléfono, boleto que se imprime, sellos que se estampan) */
import { useEffect, useRef } from "react";
import { Fraunces, DM_Sans, Bricolage_Grotesque } from "next/font/google";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import "./rumbo.css";
import Img from "@/components/Img";

gsap.registerPlugin(ScrollTrigger);

const head = Fraunces({ subsets: ["latin"], preload: false, variable: "--rb-head" });
const body = DM_Sans({ subsets: ["latin"], preload: false, variable: "--rb-body" });
const hand = Bricolage_Grotesque({ subsets: ["latin"], preload: false, variable: "--rb-hand" });

const copy = {
  es: {
    kicker: "Proyecto en equipo · 2026", build: "Lo que construí", sub: "Una app de eventos completa, de la bienvenida al boleto.",
    problem: "El problema era simple: enterarse de qué hacer el fin de semana dependía de historias y mensajes reenviados.", scroll: "Baja",
    tourTitle: ["Pantalla", "por pantalla"],
    steps: [
      { shot: "bienvenida", tag: "tus pilares", title: "Empieza por tus gustos", text: "Eliges Aventura, Conexión, Bienestar… y la app ordena todo a tu medida." },
      { shot: "inicio", tag: "buscador + filtros", title: "Explorar", text: "Buscador, filtros por categoría, un carrusel destacado y “Para tu rumbo” armado con tus intereses." },
      { shot: "evento", tag: "organizador verificado", title: "El detalle del evento", text: "Aviso de pocos lugares, calendario, plan y el precio siempre a la vista." },
      { shot: "checkout", tag: "total claro", title: "Comprar sin fricción", text: "Cantidad, correo y el costo de procesamiento desglosado antes de pagar." },
      { shot: "boleto", tag: "QR único", title: "El boleto", text: "Un código por compra, un QR generado en la app y un sello coleccionable por categoría." },
      { shot: "planes", tag: "tu ruta del finde", title: "Planes de finde", text: "Junta varios eventos en una ruta, mira el total aproximado y compártela." },
      { shot: "guardados", tag: "♥ para después", title: "Guardados", text: "Un corazón en cualquier evento y queda a mano." },
      { shot: "perfil", tag: "claro · oscuro", title: "Perfil y ajustes", text: "Zona, intereses, notificaciones y tema claro, oscuro o automático." },
    ],
    ticketTitle: ["Así se", "imprime un boleto"], ticketText: "Cada compra genera un código y un QR únicos. Y el evento deja un sello en tu pasaporte.",
    ev: "Atardecer con ritmos de la costa", when: "Domingo, 6 dic · 4:30 p. m.", where: "Playa El Sunzal", qty: "2 entradas", code: "Código", seal: "Música", qrTag: "QR generado en la app", sealTag: "sello por categoría",
    deckTitle: ["Y la", "presentación"], deckText: "Doce slides hechos dentro de la propia web: flechas para navegar, F para pantalla completa y N para el modo presentador.", slide: "Slide",
    stampsTitle: ["Detalles", "con sello"], stamps: [["Local", "Local-first", "todo se guarda en tu dispositivo"], ["Oscuro", "Modo oscuro", "con tokens de color"], ["Motion", "Con movimiento", "y respeta reduced-motion"], ["44 px", "Toques cómodos", "móvil primero"]],
    made: "Cómo está hecho",
  },
  en: {
    kicker: "Team project · 2026", build: "What I built", sub: "A complete events app, from welcome to ticket.",
    problem: "The problem was simple: finding out what to do on the weekend depended on stories and forwarded messages.", scroll: "Scroll",
    tourTitle: ["Screen", "by screen"],
    steps: [
      { shot: "bienvenida", tag: "your pillars", title: "Start with your taste", text: "You pick Adventure, Connection, Wellness… and the app tailors everything." },
      { shot: "inicio", tag: "search + filters", title: "Explore", text: "Search, category filters, a featured carousel and “For your heading” built from your interests." },
      { shot: "evento", tag: "verified organizer", title: "The event page", text: "Low-availability notice, calendar, plan and the price always in view." },
      { shot: "checkout", tag: "clear total", title: "Frictionless checkout", text: "Quantity, email and the processing fee broken out before you pay." },
      { shot: "boleto", tag: "unique QR", title: "The ticket", text: "One code per purchase, a QR generated in the app and a collectible stamp per category." },
      { shot: "planes", tag: "your weekend route", title: "Weekend plans", text: "Group several events into a route, see the approximate total and share it." },
      { shot: "guardados", tag: "♥ for later", title: "Saved", text: "Heart any event and it's within reach." },
      { shot: "perfil", tag: "light · dark", title: "Profile and settings", text: "Area, interests, notifications and a light, dark or automatic theme." },
    ],
    ticketTitle: ["This is how a", "ticket prints"], ticketText: "Every purchase generates a unique code and QR. And the event leaves a stamp in your passport.",
    ev: "Sunset with coastal rhythms", when: "Sunday, Dec 6 · 4:30 pm", where: "El Sunzal beach", qty: "2 tickets", code: "Code", seal: "Music", qrTag: "QR generated in the app", sealTag: "a stamp per category",
    deckTitle: ["And the", "presentation"], deckText: "Twelve slides built inside the site itself: arrow keys to move, F for full screen and N for presenter mode.", slide: "Slide",
    stampsTitle: ["Details", "with a stamp"], stamps: [["Local", "Local-first", "everything is kept on your device"], ["Dark", "Dark mode", "through color tokens"], ["Motion", "With motion", "and it respects reduced-motion"], ["44 px", "Comfortable taps", "mobile first"]],
    made: "How it's made",
  },
};

const tints = ["#FFF4DF", "#DDF3F0", "#FFE6DC", "#FFF4DF", "#DCEAF4", "#EEF5D2", "#FFE6DC", "#DDF3F0"];
const inks = ["#0B7F7F", "#D9582F", "#0E5A8A", "#74901A"];
const marks = [
  <path key="a" d="M78 96h44v22H78zM86 96v-8a14 14 0 0 1 28 0v8" />,
  <path key="b" d="M112 80a22 22 0 1 0 8 40 18 18 0 0 1-8-40Z" />,
  <path key="c" d="M76 108c8-22 16 22 24 0s16 22 24 0" />,
  <path key="d" d="M88 82h24v36H88zM96 110h8" />,
  <path key="e" d="M78 86v28M122 86v28M78 100h44M90 90v20" />,
];

/* QR decorativo y fijo: tres esquinas y relleno repetible */
const N = 13;
const qr = Array.from({ length: N * N }, (_, i) => {
  const r = Math.floor(i / N), c = i % N;
  const ring = (lr: number, lc: number) => lr === 0 || lr === 3 || lc === 0 || lc === 3;
  if (r < 4 && c < 4) return ring(r, c);
  if (r < 4 && c >= N - 4) return ring(r, c - (N - 4));
  if (r >= N - 4 && c < 4) return ring(r - (N - 4), c);
  return (i * 7 + r * c * 3) % 5 < 2;
});

function Device({ src, alt, className = "", children }: { src: string; alt: string; className?: string; children?: React.ReactNode }) {
  return (
    <div className={`rbDev ${className}`}>
      <i className="rbBtn a" /><i className="rbBtn b" /><i className="rbBtn c" /><i className="rbBtn d" />
      <div className="rbScreen"><Img src={src} alt={alt} />{children}<span className="rbIsland" aria-hidden /></div>
    </div>
  );
}

function Seal({ id, word, ink, mark, className = "" }: { id: string; word: string; ink: string; mark: React.ReactNode; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={`rbSeal ${className}`} style={{ "--ink": ink } as React.CSSProperties} role="img" aria-label={word}>
      <defs><path id={id} d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0" /></defs>
      <circle cx="100" cy="100" r="94" /><circle cx="100" cy="100" r="86" className="thin" /><circle cx="100" cy="100" r="58" className="dash" />
      <text><textPath href={`#${id}`} startOffset="0" textLength="446" lengthAdjust="spacing">RUMBO · SELLO · RUMBO · SELLO · </textPath></text>
      <g className="mark" transform="translate(0 -8)">{mark}</g>
      <text x="100" y="142" textAnchor="middle" className="word">{word}</text>
    </svg>
  );
}

const words = (text: string) => text.split(" ").map((w, i) => <span className="rbW" key={i} aria-hidden><i>{w}</i>&nbsp;</span>);

export default function Rumbo() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "rumbo")!;
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }
    const small = () => scroller.clientWidth < 720;

    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as HTMLElement[];
      const scene = (name: string, extra: gsap.TimelineVars = {}) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true }, ...extra });
      const titles = (name: string) => gsap.from(q(`${name} .rbHead .rbW i`), { yPercent: 120, rotation: 6, stagger: 0.08, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: q(name)[0], scroller, start: "top 55%" } });

      /* portada: el logo cae, la brújula busca el norte y al bajar el teléfono se adueña de la pantalla */
      gsap.from(q(".rbWord span"), { yPercent: -140, rotation: -16, opacity: 0, duration: 1, stagger: 0.09, delay: 0.2, ease: "bounce.out" });
      gsap.fromTo(q(".rbO"), { scale: 0, rotation: -120 }, { scale: 1, rotation: 0, duration: 0.9, delay: 0.7, ease: "back.out(2.4)" });
      gsap.to(q(".rbO svg"), { rotation: 380, duration: 2.6, delay: 1.1, ease: "elastic.out(1,0.35)" });
      gsap.from(q(".rbCopy > :not(.rbWord)"), { y: 40, opacity: 0, duration: 0.8, stagger: 0.12, delay: 1.1, ease: "power3.out" });
      gsap.from(q(".rbHeroPhone"), { y: () => scroller.clientHeight, rotation: -14, duration: 1.2, delay: 0.5, ease: "back.out(1.2)" });
      gsap.from(q(".rbSt"), { scale: 0, rotation: () => gsap.utils.random(-50, 50), duration: 0.7, stagger: 0.15, delay: 1.5, ease: "back.out(3)" });
      gsap.fromTo(q(".rbHero h1 svg"), { strokeDashoffset: 420 }, { strokeDashoffset: 0, duration: 1.1, delay: 1.9, ease: "power2.out" });
      const hero = scene(".rbHero");
      hero.to(q(".rbCopy"), { x: () => -scroller.clientWidth * 0.3, opacity: 0, scale: 0.85 }, 0)
        .to(q(".rbHeroPhone"), { x: () => (small() ? 0 : -scroller.clientWidth * 0.2), scale: 1.1, rotation: -6 }, 0)
        .to(q(".rbSt"), { scale: 1.6, opacity: 0, stagger: 0.05 }, 0.1)
        .to(q(".rbTopo"), { scale: 2.2, rotation: 10, opacity: 0.1 }, 0);

      /* recorrido: un solo teléfono, una pantalla nueva por paso, con su texto y su sticker */
      const steps = q(".rbCap"), shots = q(".rbShot"), tags = q(".rbTag"), ghosts = q(".rbGhost");
      const pin = q(".rbTour .rbPin")[0];
      gsap.set(shots.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(steps, { opacity: 0 }); gsap.set(tags, { scale: 0 }); gsap.set(ghosts, { opacity: 0 });
      const tour = scene(".rbTour");
      const side = (i: number) => (i % 2 ? -1 : 1);       // hacia dónde se corre el teléfono
      steps.forEach((cap, i) => {
        const t = i, s = side(i), dx = () => (small() ? 0 : s * scroller.clientWidth * 0.17);
        tour.to(q(".rbWrap"), { x: dx, rotation: s * 5, duration: 0.7, ease: "power2.inOut" }, t === 0 ? 0 : t - 0.2);
        if (i > 0) {
          tour.to(shots[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power2.inOut" }, t - 0.1)
            .to(steps[i - 1], { x: -s * 0 + (i % 2 ? 140 : -140), opacity: 0, duration: 0.35, ease: "power2.in" }, t - 0.25)
            .to(tags[i - 1], { scale: 0, rotation: 40, duration: 0.25, ease: "power2.in" }, t - 0.25)
            .to(ghosts[i - 1], { opacity: 0, yPercent: -30, duration: 0.3 }, t - 0.2);
        }
        tour.fromTo(cap, { x: (i % 2 ? 160 : -160), opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: "back.out(1.6)" }, t + (i ? 0.1 : -0.001))
          .fromTo(tags[i], { scale: 0, rotation: -50 }, { scale: 1, rotation: s * 7, duration: 0.5, ease: "back.out(3.2)" }, t + 0.25)
          .fromTo(ghosts[i], { opacity: 0, yPercent: 30 }, { opacity: 1, yPercent: 0, duration: 0.4 }, t + 0.05)
          .to(pin, { backgroundColor: tints[i], duration: 0.6 }, t - 0.1)
          .to(q(".rbBar i"), { scaleX: (i + 1) / steps.length, duration: 0.5 }, t);
        tour.to({}, { duration: 0.35 }, t + 0.7);
      });
      tour.set(pin, { backgroundColor: tints[0] }, 0);

      /* boleto: sale de la ranura, el QR se arma celda por celda y el sello cae con golpe */
      titles(".rbTkt");
      const tk = scene(".rbTkt");
      tk.fromTo(q(".rbTicket"), { yPercent: -112 }, { yPercent: 0, duration: 1.4, ease: "power2.out" }, 0)
        .fromTo(q(".rbQ i"), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25, stagger: { each: 0.015, from: "random" }, ease: "back.out(2)" }, 1.1)
        .fromTo(q(".rbTkt .rbInfo > *"), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.18 }, 1.3)
        .fromTo(q(".rbStampHit"), { scale: 4.5, rotation: -50, opacity: 0 }, { scale: 1, rotation: -14, opacity: 0.95, duration: 0.3, ease: "power4.in" }, 2.8)
        .fromTo(q(".rbTkt .rbPin"), { x: 0, y: 0 }, { x: 7, y: -5, duration: 0.05, repeat: 5, yoyo: true, ease: "none" }, 3.1)
        .fromTo(q(".rbCall"), { scale: 0, rotation: -30 }, { scale: 1, rotation: (i) => (i ? 6 : -7), duration: 0.5, stagger: 0.25, ease: "back.out(3)" }, 3.2)
        .to({}, { duration: 0.8 });

      /* presentación: la laptop se abre y un contador pasa por los doce slides */
      titles(".rbDeck");
      const counter = { n: 1 }, num = q(".rbSlideNo")[0];
      scene(".rbDeck")
        .fromTo(q(".rbLid"), { rotationX: -88, transformOrigin: "50% 100%" }, { rotationX: 0, duration: 1, ease: "power2.out" }, 0)
        .fromTo(q(".rbLaptop"), { y: 160, scale: 0.7 }, { y: 0, scale: 1, duration: 1.2 }, 0)
        .to(counter, { n: 12, duration: 2, snap: { n: 1 }, onUpdate: () => { num.textContent = String(Math.round(counter.n)).padStart(2, "0"); } }, 1)
        .fromTo(q(".rbDeckText > *"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.2 }, 0.8)
        .to({}, { duration: 0.6 });

      /* sellos: cada uno cae y hace temblar la pantalla */
      titles(".rbStamps");
      const sp = scene(".rbStamps");
      q(".rbStamp").forEach((el, i) => {
        sp.fromTo(el.querySelector("svg"), { scale: 4, rotation: -60, opacity: 0, y: -60 }, { scale: 1, rotation: [-8, 6, -4, 9][i], opacity: 0.95, y: 0, duration: 0.35, ease: "power4.in" }, i * 1.1)
          .fromTo(q(".rbStamps .rbPin")[0], { x: 0, y: 0 }, { x: 8, y: -6, duration: 0.05, repeat: 5, yoyo: true, ease: "none" }, i * 1.1 + 0.35)
          .fromTo(el.querySelector("p"), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, i * 1.1 + 0.4);
      });
      sp.to({}, { duration: 0.8 });

      /* cierre: el stack cae rebotando */
      gsap.from(q(".rbStack span"), { y: -260, rotation: () => gsap.utils.random(-50, 50), opacity: 0, duration: 1, stagger: 0.08, ease: "bounce.out", scrollTrigger: { trigger: q(".rbEnd")[0], scroller, start: "top 60%" } });
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    return () => { size.disconnect(); ctx.revert(); };
  }, [lang]);

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget, b = el.getBoundingClientRect();
    el.style.setProperty("--mx", String((e.clientX - b.left) / b.width - 0.5)); el.style.setProperty("--my", String((e.clientY - b.top) / b.height - 0.5));
  };

  return (
    <div className={`pv rb ${head.variable} ${body.variable} ${hand.variable}`} ref={root} key={lang}>
      <section className="rbHero"><div className="rbPin" onPointerMove={tilt}>
        <svg className="rbTopo" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <ellipse key={n} cx="560" cy="300" rx={60 + n * 62} ry={40 + n * 42} transform={`rotate(${-18 + n * 3} 560 300)`} />)}
        </svg>
        <div className="rbCopy">
          <div className="rbWord" aria-label="Rumbo">
            {["R", "u", "m", "b"].map((l, i) => <span key={i}>{l}</span>)}
            <i className="rbO" aria-hidden><svg viewBox="0 0 100 100"><path d="M50 14 62 50 50 86 38 50Z" fill="#fff" /><path d="M50 14 62 50H38Z" fill="#0E5A8A" /></svg></i>
          </div>
          <p className="rbKick">{c.kicker}</p>
          <h1>{c.build}<svg viewBox="0 0 300 16" aria-hidden><path d="M2 8c20-10 30 10 50 0s30-10 50 0 30 10 50 0 30-10 50 0 30 10 50 0 30-10 44 0" /></svg></h1>
          <p className="rbSub">{c.sub}</p>
          <p className="rbLine">{c.problem}</p>
        </div>
        <div className="rbHeroPhone">
          <div className="rbTilt"><Device src="/shots/rumbo/inicio.jpg" alt="Rumbo" className="hero" />
            <b className="rbSt s1">¡hay plan!</b><b className="rbSt s2">quedan pocas</b><b className="rbSt s3">gratis</b></div>
        </div>
        <span className="rbScroll" aria-label={c.scroll} />
      </div></section>

      <section className="rbTour"><div className="rbPin">
        <h2 className="rbHead rbTourHead" aria-label={c.tourTitle.join(" ")}>{words(c.tourTitle.join(" "))}</h2>
        {c.steps.map((s, i) => <b key={s.shot} className="rbGhost" aria-hidden>{String(i + 1).padStart(2, "0")}</b>)}
        <div className="rbWrap">
          <Device src={`/shots/rumbo/${c.steps[0].shot}.jpg`} alt="" className="stack">
            {c.steps.map((s) => <div className="rbShot" key={s.shot} aria-hidden><Img src={`/shots/rumbo/${s.shot}.jpg`} alt="" /></div>)}
          </Device>
          {c.steps.map((s, i) => <b key={s.shot} className={`rbTag ${i % 2 ? "l" : "r"}`} style={{ "--col": ["#0FA3A3", "#FF8A6B", "#C5E063", "#fff"][i % 4] } as React.CSSProperties}>{s.tag}</b>)}
        </div>
        {c.steps.map((s, i) => (
          <div key={s.shot} className={`rbCap ${i % 2 ? "r" : "l"}`}><b>{String(i + 1).padStart(2, "0")}</b><h3>{s.title}</h3><p>{s.text}</p></div>
        ))}
        <div className="rbBar" aria-hidden><i /></div>
      </div></section>

      <section className="rbTkt"><div className="rbPin">
        <h2 className="rbHead" aria-label={c.ticketTitle.join(" ")}>{words(c.ticketTitle.join(" "))}</h2>
        <div className="rbSlotBox">
          <div className="rbSlot" aria-hidden />
          <div className="rbWin">
            <div className="rbTicket">
              <div className="rbInfo">
                <small>Rumbo</small><h3>{c.ev}</h3><p>{c.when}</p><p>{c.where}</p>
                <dl><div><dt>{c.code}</dt><dd>RMB-4F7K29</dd></div><div><dt>·</dt><dd>{c.qty}</dd></div></dl>
              </div>
              <div className="rbCutLine" aria-hidden />
              <div className="rbQ" role="img" aria-label="QR">{qr.map((on, i) => on ? <i key={i} style={{ gridColumn: (i % N) + 1, gridRow: Math.floor(i / N) + 1 }} /> : null)}</div>
              <Seal id="rbTk" word={c.seal} ink="#0E5A8A" mark={marks[4]} className="rbStampHit" />
            </div>
          </div>
        </div>
        <b className="rbCall a">{c.qrTag}</b><b className="rbCall b">{c.sealTag}</b>
        <p className="rbTkText">{c.ticketText}</p>
      </div></section>

      <section className="rbDeck"><div className="rbPin">
        <h2 className="rbHead" aria-label={c.deckTitle.join(" ")}>{words(c.deckTitle.join(" "))}</h2>
        <div className="rbLaptop" onPointerMove={tilt}>
          <div className="rbLid"><Img src="/shots/rumbo/presentacion.jpg" alt={c.deckTitle.join(" ")} /><b className="rbSlideTag">{c.slide} <span className="rbSlideNo">01</span> / 12</b></div><div className="rbBase" aria-hidden />
        </div>
        <div className="rbDeckText"><p>{c.deckText}</p></div>
      </div></section>

      <section className="rbStamps"><div className="rbPin">
        <h2 className="rbHead" aria-label={c.stampsTitle.join(" ")}>{words(c.stampsTitle.join(" "))}</h2>
        <div className="rbStampRow">{c.stamps.map(([w, t, d], i) => (
          <article key={t} className="rbStamp"><Seal id={`rbArc${i}`} word={w} ink={inks[i]} mark={marks[i]} /><p><strong>{t}</strong>{d}</p></article>
        ))}</div>
      </div></section>

      <footer className="rbEnd">
        <h2>{c.made}</h2>
        <p>{p.role[lang]} · {p.period[lang]}</p>
        <p className="rbStack" aria-label={ui.stack[lang]}>{p.stack.map((s, i) => <span key={s} style={{ "--r": `${((i * 37) % 7) - 3}deg` } as React.CSSProperties}>{s}</span>)}</p>
        {p.url && <a className="rbGo" href={p.url} target="_blank" rel="noreferrer">{ui.visit[lang]} ↗</a>}
      </footer>
    </div>
  );
}
