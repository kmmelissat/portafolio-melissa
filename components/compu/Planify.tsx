"use client";
/* Planify: del caos al orden. Un planner de papel: notas que se arrastran, una semana que el scroll va armando, una decisión con sello y un rastro que se dibuja */
import { useEffect, useRef, useState } from "react";
import { Hanken_Grotesk, Caveat } from "next/font/google";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import { projects } from "@/lib/content";
import { notes, blocks, days, H0, H1, pins, priColor, justification, history, reel, copy, facts } from "./planify-data";
import "./planify.css";
import Img from "@/components/Img";

gsap.registerPlugin(ScrollTrigger);

const sans = Hanken_Grotesk({ subsets: ["latin"], preload: false, weight: ["400", "600", "800"], variable: "--pf-sans" });
const hand = Caveat({ subsets: ["latin"], preload: false, weight: ["500", "700"], variable: "--pf-hand" });
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
type Verdict = "aprobado" | "editado" | "rechazado";
type Entry = { v: number; action: Verdict | "generado"; n: number };

/* la semana: lunes a domingo, de 7 a 21 h */
/* cinta que corre: el caos, en bucle */
function Ticker({ items, rev = false }: { items: string[]; rev?: boolean }) {
  return (
    <div className={`pfTicker ${rev ? "rev" : ""}`} aria-hidden>
      <div>{[...items, ...items, ...items, ...items].map((t, i) => <span key={i}>{t}<i>✦</i></span>)}</div>
    </div>
  );
}

function Week({ lang, state = null, withPins = false }: { lang: "es" | "en"; state?: Verdict | null; withPins?: boolean }) {
  const span = H1 - H0;
  return (
    <div className={`pfWeek ${state ?? ""}`}>
      <div className="pfDays">{days.map((d) => <span key={d.es}>{d[lang]}</span>)}</div>
      <div className="pfWkBody">
        {Array.from({ length: 7 }, (_, i) => <i key={i} className="pfCol" style={{ left: `${i * 100 / 7}%` }} />)}
        {[8, 10, 12, 14, 16, 18, 20].map((h) => <i key={h} className="pfHr" style={{ top: `${(h - H0) / span * 100}%` }}><b>{h}</b></i>)}
        {blocks.map((b, k) => {
          const moved = state === "editado" && b.id === "b3";
          const s = moved ? 15 : b.s, e = moved ? 17 : b.e;
          return (
            <div key={b.id} className="pfBlk" data-id={b.id} style={{ left: `${b.day * 100 / 7}%`, top: `${(s - H0) / span * 100}%`, height: `${(e - s) / span * 100}%`, "--c": priColor[b.pri], "--k": k, "--rx": `${((k * 53) % 90) - 45}px`, "--ry": `${((k * 37) % 70) - 35}px`, "--rr": `${((k * 29) % 30) - 15}deg` } as React.CSSProperties}>
              <span>{b.title[lang]}</span><em>{String(Math.floor(s)).padStart(2, "0")}:{s % 1 ? "30" : "00"}</em>
              {state === "aprobado" && <u aria-hidden>✓</u>}{moved && <u className="pen" aria-hidden>✎</u>}
            </div>
          );
        })}
        {withPins && <i className="pfScan" />}
        {withPins && pins.map((p) => { const b = blocks.find((x) => x.id === p.on)!; return (
          <span key={p.on} className={`pfPin ${p.level}`} style={{ left: `${(b.day + 0.5) * 100 / 7}%`, top: `${(b.s - H0) / span * 100}%` }}>{p.text[lang]}</span>); })}
      </div>
    </div>
  );
}

export default function Planify() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "planify")!;
  const root = useRef<HTMLDivElement>(null);

  /* notas arrastrables, con inercia al soltar */
  type Drag = { el: HTMLElement; sx: number; sy: number; ox: number; oy: number; lx: number; ly: number; lt: number; vx: number; vy: number };
  const drag = useRef<Drag | null>(null);
  const z = useRef(10);
  const down = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    gsap.killTweensOf(el, "x,y,rotation");
    drag.current = { el, sx: e.clientX, sy: e.clientY, ox: Number(gsap.getProperty(el, "x")), oy: Number(gsap.getProperty(el, "y")), lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0 };
    el.setPointerCapture(e.pointerId); el.style.zIndex = String(++z.current); el.classList.add("held");
  };
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current; if (!d) return;
    const now = performance.now(), dt = Math.max(now - d.lt, 1);
    d.vx = d.vx * 0.6 + ((e.clientX - d.lx) / dt) * 1000 * 0.4; d.vy = d.vy * 0.6 + ((e.clientY - d.ly) / dt) * 1000 * 0.4;
    d.lx = e.clientX; d.ly = e.clientY; d.lt = now;
    gsap.set(d.el, { x: d.ox + e.clientX - d.sx, y: d.oy + e.clientY - d.sy, rotation: gsap.utils.clamp(-14, 14, d.vx * 0.012) });
  };
  const up = () => {
    const d = drag.current; if (!d) return;
    d.el.classList.remove("held"); drag.current = null;
    const k = gsap.utils.clamp(-260, 260);
    gsap.to(d.el, { x: `+=${k(d.vx * 0.22)}`, y: `+=${k(d.vy * 0.22)}`, duration: 0.8, ease: "power3.out" });
    gsap.to(d.el, { rotation: 0, duration: 1.1, ease: "elastic.out(1,0.35)" });
  };

  /* el agente ordena la pila: las notas vuelan a su carril por prioridad */
  const [sorted, setSorted] = useState(false);
  const sortNotes = () => {
    const pile = root.current!.querySelector<HTMLElement>(".pfPile")!;
    const els = gsap.utils.toArray<HTMLElement>(".pfNote", pile), next = !sorted, dur = reduced() ? 0 : 0.9;
    setSorted(next);
    if (!next) { els.forEach((el, i) => gsap.to(el, { x: 0, y: 0, scale: 1, "--r": `${el.dataset.r}deg`, duration: dur, delay: i * 0.04, ease: "back.out(1.4)" })); return; }
    const order = ["urgente", "alta", "media", "baja"], W = pile.clientWidth, w = els[0].offsetWidth, gap = 14;
    const cols = W >= 520 ? 4 : 2, sc = Math.min(1, (W - (cols - 1) * gap) / (cols * w)), cell = w * sc;
    const left0 = (W - (cols * cell + (cols - 1) * gap)) / 2;
    [...els].sort((a, b) => order.indexOf(a.dataset.pri!) - order.indexOf(b.dataset.pri!)).forEach((el, i) => {
      const col = i % cols, row = Math.floor(i / cols), pad = (w - cell) / 2;
      gsap.to(el, { x: left0 + col * (cell + gap) - el.offsetLeft - pad, y: 30 + row * (cell + gap + 8) - el.offsetTop - pad, scale: sc, "--r": "0deg", duration: dur, delay: i * 0.07, ease: "back.out(1.3)" });
    });
  };

  /* decisión */
  const [version, setVersion] = useState(3), [verdict, setVerdict] = useState<Verdict | null>(null);
  const [log, setLog] = useState<Entry[]>([{ v: 3, action: "generado", n: 0 }]);
  const decide = (v: Verdict) => { if (verdict) return; setVerdict(v); setLog((l) => [{ v: version, action: v, n: l.length }, ...l]); };
  const renew = () => { setVersion((x) => x + 1); setVerdict(null); setLog((l) => [{ v: version + 1, action: "generado", n: l.length }, ...l]); };

  useEffect(() => {
    const el = root.current!, calm = reduced(), restore: (() => void)[] = [];
    const ctx = gsap.context(() => {
      const st = { scroller: el } as const;
      const num = (t: Element, v: string) => parseFloat(getComputedStyle(t).getPropertyValue(v));
      /* 1. las notas caen */
      gsap.from(".pfNote", { y: "-120cqh", rotation: () => gsap.utils.random(-40, 40), duration: 1.1, ease: "bounce.out", stagger: 0.12, delay: 0.2 });
      gsap.from(".pfHero h1 span", { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.14, delay: 0.1 });
      if (calm) return;

      /* 2. la semana se arma con el scroll */
      const caps = gsap.utils.toArray<HTMLElement>(".pfCap");
      const tl = gsap.timeline({ scrollTrigger: { ...st, trigger: ".pfPlan", start: "top top", end: "bottom bottom", scrub: 0.6 } });
      tl.from(".pfPlan .pfBlk", { x: (_i, t) => num(t, "--rx") * 9, y: (_i, t) => num(t, "--ry") * 9 - 200, rotation: (_i, t) => num(t, "--rr") * 3, scale: 0.4, opacity: 0, ease: "back.out(1.5)", duration: 0.5, stagger: 0.16 }, 0);
      tl.from(".pfPlan .pfPin", { scale: 0, opacity: 0, ease: "back.out(3)", duration: 0.3, stagger: 0.25 }, 1.9);
      tl.fromTo(".pfScan", { left: "0%", opacity: 1 }, { left: "100%", duration: 1.9, ease: "none" }, 0).to(".pfScan", { opacity: 0, duration: 0.1 }, 1.95);
      tl.fromTo(".pfMeter b", { scaleX: 0 }, { scaleX: 0.72, duration: 1.8, ease: "none" }, 0.2);
      tl.to(caps[0], { opacity: 0.25, duration: 0.2 }, 0.9).fromTo(caps[1], { opacity: 0.25 }, { opacity: 1, duration: 0.2 }, 0.9);
      tl.to(caps[1], { opacity: 0.25, duration: 0.2 }, 1.7).fromTo(caps[2], { opacity: 0.25 }, { opacity: 1, duration: 0.2 }, 1.7);
      tl.to({}, { duration: 0.3 });

      /* 4. el rastro se dibuja */
      gsap.fromTo(".pfSpine i", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { ...st, trigger: ".pfTrail ol", start: "top 70%", end: "bottom 70%", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".pfTrail li").forEach((li) => gsap.from(li, { opacity: 0, x: 40, rotation: 2, duration: 0.7, ease: "back.out(1.6)", scrollTrigger: { ...st, trigger: li, start: "top 80%" } }));

      /* títulos que entran con una pequeña voltereta */
      gsap.utils.toArray<HTMLElement>(".pfDecTxt h2,.pfTrail h2,.pfEnd h2,.pfDecide .pfKick,.pfTrail .pfKick,.pfEnd .pfKick,.pfReel .pfKick").forEach((h) => gsap.from(h, { y: 50, rotation: 1.6, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { ...st, trigger: h, start: "top 88%" } }));
      gsap.from(".pfNoteBox", { y: 60, rotation: -6, opacity: 0, duration: 0.9, ease: "back.out(1.6)", scrollTrigger: { ...st, trigger: ".pfNoteBox", start: "top 90%" } });
      gsap.from(".pfFacts span", { y: 60, opacity: 0, scale: 0.7, duration: 0.7, stagger: 0.1, ease: "back.out(2)", scrollTrigger: { ...st, trigger: ".pfFacts", start: "top 92%" } });

      /* contadores */
      gsap.utils.toArray<HTMLElement>(".pfFacts b").forEach((b) => {
        const t = b.textContent ?? "", n = parseInt(t), suf = t.replace(/[0-9]/g, ""), o = { v: 0 };
        if (Number.isNaN(n)) return;
        b.textContent = `0${suf}`; restore.push(() => { b.textContent = t; });
        ScrollTrigger.create({ ...st, trigger: b, start: "top 92%", once: true, onEnter: () => gsap.to(o, { v: n, duration: 1.4, ease: "power2.out", onUpdate: () => { b.textContent = `${Math.round(o.v)}${suf}`; } }) });
      });

      /* 6. la lista se va tachando */
      gsap.utils.toArray<HTMLElement>(".pfDone li").forEach((li, i) => ScrollTrigger.create({ ...st, trigger: ".pfDone", start: "top 75%", onEnter: () => setTimeout(() => li.classList.add("on"), i * 160) }));
    }, el);
    return () => { restore.forEach((f) => f()); ctx.revert(); };
  }, [lang]);

  return (
    <div className={`pv pf ${sans.variable} ${hand.variable}`} ref={root} tabIndex={-1}>
      {/* 1. el caos */}
      <section className="pfHero">
        <div className="pfHeroTxt">
          <p className="pfKick">{p.name} · {c.kicker}</p>
          <h1 aria-label={`${c.hero1} ${c.hero2} ${c.hero3}`}>
            <b aria-hidden><span>{c.hero1}</span></b><b aria-hidden><span>{c.hero2}</span></b><b aria-hidden className="hl"><span>{c.hero3}</span></b>
          </h1>
          <p className="pfHint">{c.heroHint}
            <svg className="pfArrow" viewBox="0 0 120 64" aria-hidden><path pathLength="1" d="M4 8 C 36 62, 84 62, 110 26" /><path pathLength="1" d="M92 22 L111 25 L105 44" /></svg>
          </p>
          <button className={`pfSort ${sorted ? "on" : ""}`} onClick={sortNotes}><span aria-hidden>{sorted ? "↺" : "✦"}</span>{sorted ? c.unsort : c.sort}</button>
        </div>
        <div className="pfBadge" aria-hidden><span>{c.badge}</span></div>
        <div className="pfPile">
          {notes.map((n) => (
            <div key={n.id} className="pfNote" data-pri={n.pri} data-r={n.r} style={{ left: `${n.x}%`, top: `${n.y}%`, "--r": `${n.r}deg`, "--c": priColor[n.pri], "--d": `${(n.r + 6) * 0.3}s` } as React.CSSProperties}
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <i className="tape" aria-hidden />
              <strong>{n.title[lang]}</strong>
              <span>{n.cat[lang]} · {n.h} h</span>
              <em>{n.due[lang]}</em>
            </div>
          ))}
        </div>
        <p className="pfScroll" aria-hidden>{c.scroll} ↓</p>
      </section>

      <Ticker items={notes.map((n) => n.title[lang])} />

      {/* 2. el agente propone: el escenario queda fijo y el scroll arma la semana */}
      <section className="pfPlan">
        <div className="pfStick">
          <div className="pfPlanHead">
            <p className="pfKick">{c.s2k}</p>
            <div className="pfCaps">{c.s2.map((t, i) => <h2 key={t} className="pfCap" style={{ opacity: i ? 0.25 : 1 }}><i>{i + 1}</i>{t}</h2>)}</div>
            <div className="pfMeter"><span>{c.viable}</span><i><b /></i></div>
          </div>
          <Week lang={lang} withPins />
        </div>
      </section>

      {/* 3. tú decides */}
      <section className="pfDecide">
        <div className="pfDecTxt">
          <p className="pfKick">{c.s3k}</p>
          <h2>{c.s3}</h2>
          <p>{c.s3p}</p>
          <div className="pfNoteBox"><b>{c.just} · {c.version} {version}</b><p>{justification[lang]}</p></div>
          <div className="pfAct">
            {verdict ? <button className="pfBtn solid" onClick={renew}>{c.again}</button> : <>
              <button className="pfBtn" onClick={() => decide("rechazado")}>{c.reject}</button>
              <button className="pfBtn" onClick={() => decide("editado")}>{c.edit}</button>
              <button className="pfBtn solid" onClick={() => decide("aprobado")}>{c.approve}</button></>}
          </div>
        </div>
        <div className="pfDecBoard">
          <div className={`pfSheet ${verdict ?? ""}`} key={version}>
            <Week lang={lang} state={verdict} />
            {verdict === "aprobado" && <span key={`c${version}`} className="pfConf" aria-hidden>{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ "--a": `${i * 15}deg`, "--d": `${110 + (i * 53) % 150}px`, "--c": ["#FFE27A", "#FF8FA3", "#8EC5FF", "#A8E6C3"][i % 4], "--t": `${(i % 6) * 0.03}s` } as React.CSSProperties} />)}</span>}
            {verdict && <span key={verdict} className={`pfStamp ${verdict}`} aria-hidden>{c.stamps[verdict]}</span>}
          </div>
          <div className="pfTape" aria-live="polite">
            <h3>{c.tape}</h3>
            <ol>{log.map((e) => <li key={e.n} className={e.action}><b>v{e.v}</b><span>{e.action === "generado" ? c.agent : c.you}</span><em>{e.action === "generado" ? c.actions.generado : c.stamps[e.action]}</em></li>)}
              {!verdict && <li className="wait"><span>{c.pending}</span></li>}</ol>
          </div>
        </div>
      </section>

      {/* 4. el rastro */}
      <section className="pfTrail">
        <p className="pfKick">{c.s4k}</p>
        <h2>{c.s4}</h2>
        <ol>
          <span className="pfSpine" aria-hidden><i /></span>
          {history.map((h, i) => (
            <li key={i} className={h.action}>
              <i className="node" aria-hidden>v{h.v}</i>
              <div><em>{h.when[lang]}</em><b>{c.actions[h.action]}</b>{h.note && <q>{h.note[lang]}</q>}</div>
            </li>
          ))}
        </ol>
      </section>

      <Ticker items={p.stack} rev />

      {/* 5. la app real */}
      <section className="pfReel">
        <p className="pfKick">{c.s5k}</p>
        <div className="pfBelt" aria-hidden>
          <div>{[...reel, ...reel].map((r, i) => (
            <figure key={i}><span className="pfBar"><i /><i /><i /><em>planify-khaki.vercel.app{r.path}</em></span><Img src={`/shots/planify/${r.file}.jpg`} alt="" loading="lazy" /></figure>))}</div>
        </div>
        <p className="pfFine">{c.s5}</p>
      </section>

      {/* 6. cierre de semana */}
      <section className="pfEnd">
        <p className="pfKick">{c.s6k}</p>
        <h2>{c.s6}</h2>
        <ul className="pfDone">{p.stack.map((x) => <li key={x}><i aria-hidden /><span>{x}</span></li>)}</ul>
        <div className="pfFacts">{facts.map(([v, t]) => <span key={v}><b>{v}</b><em>{t[lang]}</em></span>)}</div>
        <a className="pfGo" href="https://github.com/kmmelissat/planify" target="_blank" rel="noreferrer">{c.visit} <span aria-hidden>↗</span></a>
      </section>
    </div>
  );
}
