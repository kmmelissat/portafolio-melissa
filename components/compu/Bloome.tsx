"use client";
/* bloomé: una moneda que explota, notas que se tachan, el prototipo que crece y un correo que se vuelve gasto */
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects } from "@/lib/content";
import type { Shot } from "@/lib/shots";
import "./bloome.css";

gsap.registerPlugin(ScrollTrigger);

const copy = {
  es: {
    title: ["No la encontré.", "Así que la estoy haciendo."], scroll: "Baja",
    one: "Capítulo 1 · La búsqueda", oneTitle: "¿En qué se me fue el dinero?",
    oneText: "Quería una respuesta sin anotar cada café. Busqué una app que me la diera y ninguna era para mí.",
    no: ["Anotar todo a mano", "Una hoja de cálculo más", "Que no hable con mi banco", "Que parezca declaración de impuestos"], none: "Ninguna era para mí.",
    two: "Capítulo 2 · El prototipo", twoTitle: "Entonces abrí el editor.",
    twoText: "Empecé a prototipar la app que yo quería usar: bonita, tranquila y pensada para el teléfono.",
    video: "La landing de demo, de arriba a abajo", visit: "Ver la demo",
    three: "Capítulo 3 · Las conexiones", threeTitle: "La idea: que se anote sola.",
    flow: ["El banco manda un correo", "bloomé lo lee", "El gasto queda registrado"],
    mail: ["Notificación de compra", "Comercio", "Café Tortuga", "Monto", "$4.50", "Fecha", "Hoy 8:14 am", "Tarjeta", "•••• 4821"], sample: "Ejemplo ilustrativo", expense: "Cafetería",
    built: "Lo que construyo", builtTitle: "Debajo de lo bonito hay código.",
    cards: [
      ["Backend", "API y base de datos de transacciones, tarjetas y presupuestos.", "Hecho", "done"],
      ["IA que lee correos", "Extrae monto, comercio, fecha y tarjeta de la notificación del banco y crea el gasto.", "Diseñado", "plan"],
      ["Presupuestos y alertas", "Barras de progreso y avisos al llegar al 80% y al 100%.", "Diseñado", "plan"],
      ["Privacidad primero", "Nunca guarda el número completo de la tarjeta, solo los últimos 4 dígitos.", "Decisión", "done"],
    ],
    four: "Continuará…", fourTitle: "Dónde va hoy", status: [["Backend", "Listo", 100], ["Diseños de demo", "Listos", 100], ["La app completa", "En construcción", 40]], stack: "Stack",
  },
  en: {
    title: ["I couldn't find it.", "So I'm building it."], scroll: "Scroll",
    one: "Chapter 1 · The search", oneTitle: "Where did my money go?",
    oneText: "I wanted an answer without writing down every coffee. I looked for an app that could give it to me and none felt like mine.",
    no: ["Typing everything by hand", "One more spreadsheet", "No link to my bank", "Feeling like a tax return"], none: "None felt like mine.",
    two: "Chapter 2 · The prototype", twoTitle: "So I opened the editor.",
    twoText: "I started prototyping the app I wanted to use: pretty, calm and made for the phone.",
    video: "The demo landing page, top to bottom", visit: "See the demo",
    three: "Chapter 3 · The connections", threeTitle: "The idea: it logs itself.",
    flow: ["The bank sends an email", "bloomé reads it", "The expense is logged"],
    mail: ["Purchase notification", "Merchant", "Café Tortuga", "Amount", "$4.50", "Date", "Today 8:14 am", "Card", "•••• 4821"], sample: "Illustrative example", expense: "Coffee shop",
    built: "What I'm building", builtTitle: "Under the pretty there's code.",
    cards: [
      ["Backend", "API and database for transactions, cards and budgets.", "Done", "done"],
      ["AI that reads emails", "Extracts amount, merchant, date and card from the bank notice and creates the expense.", "Designed", "plan"],
      ["Budgets and alerts", "Progress bars and warnings at 80% and 100%.", "Designed", "plan"],
      ["Privacy first", "Never stores the full card number, only the last 4 digits.", "Decision", "done"],
    ],
    four: "To be continued…", fourTitle: "Where it stands", status: [["Backend", "Done", 100], ["Demo designs", "Done", 100], ["The full app", "In progress", 40]], stack: "Stack",
  },
};

export default function Bloome({ video }: { video?: Shot }) {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "bloome")!;
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }
    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as HTMLElement[];
      const scene = (name: string) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true } });

      /* 1. el título entra y la moneda de abajo explota hasta ser la pantalla */
      gsap.from(q(".bTitle span"), { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.15, ease: "power4.out", delay: 0.2 });
      scene(".bOpen")
        .to(q(".bTitle, .bTag0, .bHint"), { yPercent: -40, opacity: 0, duration: 0.5 }, 0.05)
        .fromTo(q(".bHole"), { clipPath: "circle(2.5% at 50% 82%)" }, { clipPath: "circle(130% at 50% 60%)", duration: 1, ease: "power2.in" }, 0)
        .fromTo(q(".bHole h2"), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.6)
        .to({}, { duration: 0.3 });

      /* 2. las notas llegan, se tachan y se van */
      const notes = q(".bNote"), strikes = q(".bNote i"), s2 = scene(".bSearch");
      notes.forEach((n, i) => s2.fromTo(n, { x: () => (i % 2 ? 1 : -1) * scroller.clientWidth, y: () => (i % 2 ? -1 : 1) * 80, rotation: i % 2 ? 50 : -50, opacity: 0 }, { x: 0, y: 0, rotation: ((i * 53) % 11) - 5, opacity: 1, duration: 0.9, ease: "back.out(1.3)" }, i * 0.8));
      s2.fromTo(strikes, { scaleX: 0 }, { scaleX: 1, duration: 0.45, stagger: 0.35 }, 3.8)
        .to(notes, { y: () => scroller.clientHeight * 1.1, rotation: (i) => (i % 2 ? 40 : -40), opacity: 0, duration: 0.9, stagger: 0.12, ease: "power2.in" }, 5.6)
        .fromTo(q(".bNone"), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(2)" }, 6.4)
        .to({}, { duration: 0.6 });

      /* 3. el prototipo crece desde una miniatura */
      gsap.from(q(".bProto h2 span"), { yPercent: 110, opacity: 0, stagger: 0.08, ease: "power4.out", scrollTrigger: { trigger: q(".bProto")[0], scroller, start: "top 40%" } });
      scene(".bProto")
        .fromTo(q(".bFrame"), { scale: 0.32, rotation: 9, y: () => scroller.clientHeight * 0.35 }, { scale: 1, rotation: 0, y: 0, duration: 1, ease: "power2.out" }, 0)
        .to(q(".bProto .bLead"), { opacity: 0, y: -40, duration: 0.5 }, 0.3)
        .to({}, { duration: 0.4 });

      /* 4. el correo se lee y se vuelve gasto */
      const count = { v: 0 }, amount = q(".bAmount")[0];
      amount.textContent = "$0.00";
      const f = scene(".bFlow"), steps = q(".bSteps li");
      f.fromTo(q(".bMail"), { x: () => -scroller.clientWidth * 0.6, rotation: -14, opacity: 0 }, { x: 0, rotation: -2, opacity: 1, duration: 1, ease: "power3.out" }, 0)
        .to(steps[0], { opacity: 1, duration: 0.2 }, 0.3)
        .fromTo(q(".bScan"), { top: "0%", opacity: 0 }, { top: "100%", opacity: 1, duration: 1.2 }, 1.1)
        .to(steps[0], { opacity: 0.3, duration: 0.2 }, 1.1).to(steps[1], { opacity: 1, duration: 0.2 }, 1.1)
        .fromTo(q(".bMail dd"), { backgroundColor: "#fb9d9c00" }, { backgroundColor: "#fb9d9c66", duration: 0.3, stagger: 0.3 }, 1.2)
        .to(q(".bScan"), { opacity: 0, duration: 0.2 }, 2.4)
        .fromTo(q(".bPulse"), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" }, 2.3)
        .fromTo(q(".bExpense"), { x: () => scroller.clientWidth * 0.5, rotation: 10, opacity: 0 }, { x: 0, rotation: 2, opacity: 1, duration: 1, ease: "power3.out" }, 2.8)
        .to(steps[1], { opacity: 0.3, duration: 0.2 }, 2.8).to(steps[2], { opacity: 1, duration: 0.2 }, 2.8)
        .to(count, { v: 4.5, duration: 0.9, onUpdate: () => { amount.textContent = "$" + count.v.toFixed(2); } }, 3.2)
        .fromTo(q(".bCheck"), { scale: 0 }, { scale: 1, duration: 0.4, ease: "back.out(3)" }, 4)
        .to({}, { duration: 0.6 });

      /* 5. las tarjetas de lo que construyo se reparten */
      q(".bBuilt li").forEach((el, i) => gsap.from(el, { x: i % 2 ? 140 : -140, y: 60, rotation: i % 2 ? 8 : -8, opacity: 0, ease: "power3.out", scrollTrigger: { trigger: el, scroller, start: "top 96%", end: "top 66%", scrub: 0.5 } }));

      /* 6. las barras se llenan */
      q(".bStatus li").forEach((el) => gsap.fromTo(el.querySelector("i"), { width: "0%" }, { width: `${el.dataset.pct}%`, ease: "none", scrollTrigger: { trigger: el, scroller, start: "top 92%", end: "top 55%", scrub: 0.5 } }));
      gsap.from(q(".bStack span"), { y: 30, opacity: 0, stagger: 0.06, ease: "back.out(2)", scrollTrigger: { trigger: q(".bStack")[0], scroller, start: "top 95%" } });
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); size.disconnect(); ctx.revert(); };
  }, [lang]);

  const words = (s: string) => s.split(" ").map((w, i) => <span key={i}>{w}&nbsp;</span>);
  const m = c.mail;

  return (
    <div className="pv bl" ref={root} key={lang}>
      <section className="bOpen"><div className="bPin">
        <p className="bTag bTag0">{p.name} · {p.role[lang]} · {p.period[lang]}</p>
        <h1 className="bTitle"><b><span>{c.title[0]}</span></b><b><em><span>{c.title[1]}</span></em></b></h1>
        <small className="bHint">{c.scroll} ↓</small>
        <div className="bHole"><p className="bTag">{c.one}</p><h2>{c.oneTitle}</h2></div>
      </div></section>

      <section className="bSearch"><div className="bPin">
        <p className="bText">{c.oneText}</p>
        <div className="bPile">{c.no.map((x, i) => <div className="bNote" key={x} style={{ left: `${[4, 50, 12, 46][i]}%`, top: `${[8, 20, 52, 60][i]}%` }}>{x}<i aria-hidden /></div>)}</div>
        <h2 className="bNone">{c.none}</h2>
      </div></section>

      <section className="bProto"><div className="bPin">
        <div className="bLead"><p className="bTag">{c.two}</p><h2>{words(c.twoTitle)}</h2><p>{c.twoText}</p></div>
        <figure className="bFrame">
          <div className="bBar" aria-hidden><i /><i /><i /><span>bloome-beta.vercel.app</span></div>
          {video?.src && <video src={video.src} autoPlay muted loop playsInline aria-label={c.video} />}
        </figure>
        {p.url && <a className="bBtn" href={p.url} target="_blank" rel="noreferrer">{c.visit} ↗</a>}
      </div></section>

      <section className="bFlow"><div className="bPin">
        <p className="bTag">{c.three}</p><h2>{c.threeTitle}</h2>
        <div className="bStage">
          <div className="bMail"><small>✉ {m[0]}</small><dl>{[[m[1], m[2]], [m[3], m[4]], [m[5], m[6]], [m[7], m[8]]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><u className="bScan" aria-hidden /></div>
          <div className="bPulse" aria-hidden>✿</div>
          <div className="bExpense"><small>{c.expense}</small><strong>Café Tortuga</strong><b className="bAmount">$0.00</b><em className="bCheck" aria-hidden>✓</em></div>
        </div>
        <ol className="bSteps">{c.flow.map((x, i) => <li key={x}><b>{i + 1}</b>{x}</li>)}</ol>
        <small className="bSample">{c.sample}</small>
      </div></section>

      <section className="bBuilt">
        <p className="bTag">{c.built}</p><h2>{c.builtTitle}</h2>
        <ul>{c.cards.map(([what, text, state, kind]) => <li key={what} className={kind}><b>{state}</b><h3>{what}</h3><p>{text}</p></li>)}</ul>
      </section>

      <section className="bEnd">
        <p className="bTag">{c.four}</p><h2>{c.fourTitle}</h2>
        <ul className="bStatus">{c.status.map(([what, state, pct]) => <li key={what as string} data-pct={pct}><span><strong>{what}</strong><em>{state}</em></span><div><i style={{ "--w": `${pct}%` } as React.CSSProperties} /></div></li>)}</ul>
        <div className="bStack" aria-label={c.stack}>{p.stack.map((s) => <span key={s}>{s}</span>)}</div>
      </section>
    </div>
  );
}
