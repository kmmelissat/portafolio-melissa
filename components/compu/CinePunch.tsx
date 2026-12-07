"use client";
/* Punch: una perforación que se abre, un ticket que se imprime con todo lo que hace, el chat y el camino al lanzamiento */
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import { stories } from "@/lib/stories";
import { features, chat, road, built } from "@/lib/punch";
import type { Shot } from "@/lib/shots";
import "./punch.css";
import Img from "@/components/Img";

gsap.registerPlugin(ScrollTrigger);

export default function CinePunch({ cover, shots }: { cover: Shot; shots: Shot[] }) {
  const { lang } = useLang(), es = lang === "es";
  const p = projects.find((x) => x.slug === "punch")!, s = stories.punch;
  const root = useRef<HTMLDivElement>(null);
  /* solo se muestran las pantallas que ya tienen captura en public/shots/punch */
  const screens = s.steps.map((step, i) => ({ step, shot: shots[i] })).filter((x) => x.shot?.src);
  const total = features.reduce((n, f) => n + f.items.length, 0);

  useEffect(() => {
    const scroller = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }
    const ctx = gsap.context((self) => {
      const q = (x: string) => self.selector!(x) as HTMLElement[];
      const scene = (name: string) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub: 0.7, invalidateOnRefresh: true } });

      /* 1. el punto del logo perfora la pantalla */
      gsap.from(q(".kWord"), { scale: 3, opacity: 0, duration: 0.5, delay: 0.35, ease: "power4.in" });
      gsap.fromTo(q(".kWord"), { x: -14 }, { x: 0, duration: 0.5, delay: 0.85, ease: "elastic.out(2,0.2)" });
      scene(".kOpen")
        .fromTo(q(".kHole"), { clipPath: "circle(3.5% at 50% 74%)" }, { clipPath: "circle(125% at 50% 50%)", duration: 1, ease: "power2.in" }, 0)
        .fromTo(q(".kHole img"), { scale: 1.25 }, { scale: 1, duration: 1 }, 0)
        .to(q(".kWord, .kLead"), { yPercent: -60, opacity: 0, duration: 0.5 }, 0.1)
        .to({}, { duration: 0.25 });

      /* 1b. lo que construí: las tarjetas suben una a una */
      q(".kBuilt li").forEach((el, i) => gsap.from(el, { y: 70, opacity: 0, ease: "power3.out", scrollTrigger: { trigger: el, scroller, start: "top 95%", end: "top 70%", scrub: 0.5 }, delay: (i % 2) * 0.05 }));

      /* 2. el ticket sale impreso, línea por línea */
      scene(".kPrint").fromTo(q(".kTicket"), { y: () => scroller.clientHeight * 0.8 }, { y: () => -(q(".kTicket")[0].offsetHeight - scroller.clientHeight * 0.75) });

      /* 3. las pantallas caen como tickets perforados sobre la mesa */
      const cards = q(".kShot");
      if (cards.length) {
        const tl = scene(".kDesk");
        cards.forEach((c, i) => tl.fromTo(c, { y: () => scroller.clientHeight, rotation: i % 2 ? 24 : -24, scale: 1.15 }, { y: 0, rotation: ((i * 37) % 9) - 4, scale: 1, duration: 1, ease: "power3.out" }, i));
        tl.to({}, { duration: 0.4 });
      }

      /* 4. el chat se escribe solo */
      const talk = scene(".kChat");
      q(".kMsg").forEach((m, i) => talk.fromTo(m, { opacity: 0, y: 60, scale: 0.6 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(2)" }, i * 0.7));
      talk.to({}, { duration: 0.6 });

      /* 5. el camino se va llenando */
      gsap.fromTo(q(".kLine i"), { scaleY: 0 }, { scaleY: 0.42, ease: "none", scrollTrigger: { trigger: q(".kRoad")[0], scroller, start: "top 70%", end: "center center", scrub: 0.5 } });
      q(".kRoad li").forEach((el) => gsap.from(el, { x: 90, opacity: 0, ease: "power3.out", scrollTrigger: { trigger: el, scroller, start: "top 96%", end: "top 72%", scrub: 0.5 } }));
    }, scroller);
    const size = new ResizeObserver(() => ScrollTrigger.refresh());
    size.observe(scroller);
    const later = setTimeout(() => ScrollTrigger.refresh(), 700);
    return () => { clearTimeout(later); size.disconnect(); ctx.revert(); };
  }, [lang, screens.length]);

  return (
    <div className="pv punch" ref={root} key={lang}>
      <section className="kOpen"><div className="kPin">
        <h1 className="kWord">punch<i>.</i></h1>
        <div className="kLead"><p>{p.line[lang]}</p><small>{p.role[lang]} · {es ? "Beta en construcción" : "Beta under construction"}</small></div>
        <div className="kHole">{cover.src && <Img src={cover.src} alt="Marketplace de Punch" />}</div>
      </div></section>

      <section className="kSay"><p>{p.context[lang]}</p><a href={p.url} target="_blank" rel="noreferrer">{es ? "Probar Punch" : "Try Punch"} ↗</a></section>

      <section className="kBuilt">
        <small>{es ? "Lo que construí" : "What I built"}</small>
        <h2>{es ? "Debajo hay ingeniería" : "There's engineering underneath"}</h2>
        <ul>{built.map((b) => <li key={b.tag}><code>{b.tag}</code><h3>{b.title[lang]}</h3><p>{b.text[lang]}</p></li>)}</ul>
      </section>

      <section className="kPrint"><div className="kPin">
        <h2>{es ? "Todo lo que hace" : "Everything it does"}<b>{total}</b></h2>
        <div className="kSlot"><div className="kTicket">
          <strong>punch.</strong><small>{es ? "ticket de funcionalidades" : "feature receipt"}</small>
          {features.map((f) => <div key={f.area.es}><h3>{f.area[lang]}</h3><ul>{f.items.map((x) => <li key={x.es}><span>{x[lang]}</span><em>✓</em></li>)}</ul></div>)}
          <p>TOTAL <span>{total}</span></p><i aria-hidden />
        </div></div>
      </div></section>

      {screens.length > 0 && <section className="kDesk" style={{ height: `${screens.length * 70 + 60}cqh` }}><div className="kPin">
        <h2>{s.tourTitle[lang]}</h2>
        <div className="kPile">{screens.map(({ step, shot }, i) => (
          <figure className="kShot" key={step.id}>
            <Img src={shot.src!} alt={step.title[lang]} />
            <figcaption><b>{String(i + 1).padStart(2, "0")} {step.title[lang]}</b><span>{step.text?.[lang]}</span></figcaption>
          </figure>
        ))}</div>
      </div></section>}

      <section className="kChat"><div className="kPin">
        <h2>{es ? "Se maneja hablando" : "Run it by chatting"}</h2>
        <div className="kTalk">{chat.map(([m, who]) => <p className={`kMsg ${who}`} key={m.es}>{m[lang]}</p>)}</div>
      </div></section>

      <section className="kRoad">
        <h2>{es ? "De una materia al mercado" : "From a class to the market"}</h2>
        <div><div className="kLine" aria-hidden><i /></div>
          <ol>{road.map((r) => <li className={r.state} key={r.title.es}><small>{r.state === "done" ? (es ? "Hecho" : "Done") : r.state === "now" ? (es ? "Ahora" : "Now") : (es ? "Sigue" : "Next")}</small><h3>{r.title[lang]}</h3><p>{r.text[lang]}</p></li>)}</ol>
        </div>
        <a href={p.url} target="_blank" rel="noreferrer">{ui.visit[lang]} ↗</a>
      </section>
    </div>
  );
}
