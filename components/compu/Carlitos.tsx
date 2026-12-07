"use client";
/* Carlitos Shop: una película interactiva de pantalla fija. Las escenas cambian con un iris y Carlitos, la mascota, guía */
import { useCallback, useEffect, useRef, useState } from "react";
import { DM_Mono } from "next/font/google";
import { useLang } from "../Providers";
import { projects } from "@/lib/content";
import { copy, scenes, catColors, cats, facts, swatches, design, nodes } from "./carlitos-data";
import "./carlitos.css";
import Img from "@/components/Img";

const mono = DM_Mono({ subsets: ["latin"], preload: false, weight: ["400", "500"], variable: "--cs-mono" });
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const HOLD = 7000;

function Mascot({ className = "" }: { className?: string }) {
  return <span className={`csMascot ${className}`} aria-hidden><Img src="/compu/icons/carlitos.svg" alt="" /></span>;
}

/* palabra gigante: cada letra cae con su resorte */
function Word({ text, dot = true }: { text: string; dot?: boolean }) {
  return <h2 className="csWord" aria-label={text}>{text.split("").map((ch, i) => <span key={i} aria-hidden style={{ "--i": i } as React.CSSProperties}>{ch === " " ? " " : ch}</span>)}{dot && <span className="dot" aria-hidden style={{ "--i": text.length } as React.CSSProperties}>.</span>}</h2>;
}

function Frame({ src, alt, className = "", url }: { src: string; alt: string; className?: string; url: string }) {
  return <div className={`csFrame ${className}`}><span className="csBar"><i /><i /><i /><em>{url}</em></span><Img src={`/shots/carlitos/${src}.jpg`} alt={alt} /></div>;
}

export default function Carlitos() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "carlitos")!;
  const root = useRef<HTMLDivElement>(null), lock = useRef(0), out = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [cur, setCur] = useState(0), [prev, setPrev] = useState<number | null>(null), [fwd, setFwd] = useState(true);
  const [auto, setAuto] = useState(true);
  const id = scenes[cur], dz = design[lang];

  useEffect(() => { if (reduced()) setAuto(false); root.current?.focus({ preventScroll: true }); }, []);
  const go = useCallback((i: number) => {
    if (i < 0 || i >= scenes.length || i === cur) return;
    if (out.current) clearTimeout(out.current);
    setFwd(i > cur); setPrev(cur); setCur(i);
    out.current = setTimeout(() => setPrev(null), 1000);
  }, [cur]);
  useEffect(() => () => { if (out.current) clearTimeout(out.current); }, []);

  /* avanza solo, salvo en la escena interactiva y en la última */
  useEffect(() => {
    if (!auto || cur >= scenes.length - 1) return;
    const t = setTimeout(() => go(cur + 1), HOLD);
    return () => clearTimeout(t);
  }, [auto, cur, id, go]);

  const key = (e: React.KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") { e.preventDefault(); go(cur + 1); }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); go(cur - 1); }
  };
  const wheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaY) < 24 || Date.now() < lock.current) return;
    lock.current = Date.now() + 1100; go(cur + (e.deltaY > 0 ? 1 : -1));
  };
  const look = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", String((e.clientX - b.left) / b.width - 0.5));
    e.currentTarget.style.setProperty("--py", String((e.clientY - b.top) / b.height - 0.5));
  };

  /* mazo del panel */
  const [deck, setDeck] = useState(0);
  const cards = ["admin-pedidos", "admin-analitica", "admin-productos"];
  const [pop, setPop] = useState<number | null>(null);

  const scene = (i: number) => {
    const s = scenes[i];
    if (s === "title") return (
      <>
        <div className="csFall" aria-hidden>{Array.from({ length: 16 }, (_, k) => <i key={k} style={{ "--k": k, "--c": catColors[cats[k % cats.length]], left: `${k * 6 + 2 + (k % 3)}%` } as React.CSSProperties} />)}</div>
        <div className="csCounter" aria-hidden />
        <div className="csTitle">
          <p className="csKick">{c.kicker}</p>
          <h1 aria-label="Carlitos Shop">{"Carlit".split("").map((ch, k) => <span key={k} aria-hidden style={{ "--i": k } as React.CSSProperties}>{ch}</span>)}<Mascot className="csO" /><span aria-hidden style={{ "--i": 7 } as React.CSSProperties}>s</span><em aria-hidden style={{ "--i": 8 } as React.CSSProperties}>Shop</em></h1>
          <p className="csTag">{c.tag}</p>
          <button className="csGo" onClick={() => go(1)}>{c.start} <span aria-hidden>→</span></button>
        </div>
      </>
    );
    if (s === "pick") return (
      <div className="csSplit">
        <div className="csSay"><Word text={c.word.pick} /><p>{c.sub.pick}</p></div>
        <div className="csStage"><Frame src="products" alt="" url="carlitos-esen.vercel.app/products" className="tilt" />
          {cats.map((k, n) => <span key={k} className="csSticker" style={{ "--c": catColors[k], "--n": n } as React.CSSProperties}>{k}</span>)}</div>
      </div>
    );
    if (s === "pay") return (
      <div className="csSplit flip">
        <div className="csSay"><Word text={c.word.pay} /><p>{c.sub.pay}</p></div>
        <div className="csStage"><Frame src="checkout-pago" alt="" url="carlitos-esen.vercel.app/checkout" className="tilt" />
          {[c.cash, c.card, c.transfer].map((t, n) => <span key={t} className="csCoin" style={{ "--n": n } as React.CSSProperties}>{t}</span>)}</div>
      </div>
    );
    if (s === "ship") return (
      <div className="csShip">
        <div className="csSay"><Word text={c.word.ship} /><p>{c.sub.ship}</p></div>
        <div className="csRoad" aria-hidden>
          <div className="csHouse"><span className="csSign">{c.door}</span><i className="csDoor" /></div>
          <div className="csRunner"><span className="csDust" /><Mascot className="csRoll" /><span className="csBag" /></div>
          <span className="csHey">{c.done}</span>
          <Frame src="confirmacion" alt="" url="/orders/confirmation" className="csPrint" />
        </div>
      </div>
    );
    if (s === "design") return (
      <div className="csSplit csDesign">
        <div className="csSay"><Word text={c.word.design} /><p>{c.sub.design}</p></div>
        <div className="csBoard">
          <section className="csCell sw"><h3>{dz.palette}</h3><div>{swatches.map((x, n) => <span key={x.hex} style={{ "--bg": x.hex, "--fg": x.ink, "--n": n } as React.CSSProperties}><b>{x.name[lang]}</b><em>{x.hex}</em></span>)}</div></section>
          <section className="csCell ty"><h3>{dz.type}</h3><p className="csAa" aria-hidden>Aa</p><p className="csTyName">Mona Sans</p>{[400, 600, 700, 900].map((w) => <p key={w} className="csTyRow" style={{ fontWeight: w }}><i>{w}</i>{dz.sample}</p>)}</section>
          <section className="csCell sy"><h3>{dz.system}</h3><div>{cats.map((k, n) => <span key={k} style={{ "--c": catColors[k], "--n": n } as React.CSSProperties}><i />{k}</span>)}</div></section>
          <section className="csCell pt"><h3>{dz.parts}</h3><div className="csParts"><span className="pillNav"><Mascot /><i /><b>Sign Up</b></span><span className="gradBtn">Place Order</span><span className="tagP">Cookies</span></div></section>
        </div>
      </div>
    );
    if (s === "build") return (
      <div className="csSplit csBuild">
        <div className="csSay"><Word text={c.word.build} /><p>{c.sub.build}</p></div>
        <div className="csArch">{nodes.map((n, k) => (
          <div key={n.id} className={`csNode n-${n.id}`} style={{ "--k": k } as React.CSSProperties}>
            <h3>{n.name[lang]}</h3>
            <p>{n.items.map((x) => <span key={x}>{x}</span>)}</p>
            {n.note && <em>{n.note[lang]}</em>}
          </div>))}
          <span className="csWire w1" aria-hidden /><span className="csWire w2" aria-hidden /><span className="csWire w3" aria-hidden />
        </div>
      </div>
    );
    if (s === "admin") return (
      <div className="csSplit">
        <div className="csSay"><Word text={c.word.admin} /><p>{c.sub.admin}</p></div>
        <div className="csStage deck" onClick={() => setDeck((d) => (d + 1) % cards.length)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setDeck((d) => (d + 1) % cards.length); } }} aria-label={c.next}>
          {cards.map((f, n) => { const r = (n - deck + cards.length) % cards.length; return <Frame key={f} src={f} alt="" url={`/admin/${f.replace("admin-", "")}`} className={`csCard r${r}`} />; })}
        </div>
      </div>
    );
    return (
      <div className="csEnd">
        <Mascot className="csBig" />
        <Word text={c.word.end} dot={false} />
        <p className="csEndSub">{c.sub.end}</p>
        <div className="csFacts">{facts.map(([v, t], n) => <button key={v} className={pop === n ? "pop" : ""} onClick={() => { setPop(n); setTimeout(() => setPop(null), 600); }} style={{ "--n": n } as React.CSSProperties}><b>{v}</b><span>{t[lang]}</span></button>)}</div>
        <p className="csStack">{p.stack.map((x) => <span key={x}>{x}</span>)}</p>
        <a className="csGo dark" href={p.url} target="_blank" rel="noreferrer">{c.visit} <span aria-hidden>↗</span></a>
      </div>
    );
  };

  return (
    <div className={`pv cs ${mono.variable}`} ref={root} tabIndex={-1} onKeyDown={key} onWheel={wheel} onPointerMove={look} data-scene={id} style={{ "--ox": fwd ? "50%" : "9%", "--oy": "93%" } as React.CSSProperties}>
      {prev !== null && <div className={`csScn out s-${scenes[prev]}`} key={"o" + prev} aria-hidden>{scene(prev)}</div>}
      <div className={`csScn in s-${id}`} key={"i" + cur}>{scene(cur)}</div>

      <div className={`csGuide ${cur === 0 ? "hide" : ""}`} aria-live="polite">
        <Mascot />
        <p key={id}>{c.bubble[id]}</p>
      </div>

      <nav className="csNav" aria-label="Carlitos Shop">
        <button onClick={() => go(cur - 1)} disabled={cur === 0} aria-label={c.prev}>←</button>
        <ol>{scenes.map((x, k) => <li key={x}><button className={k === cur ? "on" : k < cur ? "past" : ""} onClick={() => go(k)} aria-label={c.names[x]} aria-current={k === cur}>{k === cur && <i key={cur} className={auto && k < scenes.length - 1 ? "run" : ""} style={{ "--hold": `${HOLD}ms` } as React.CSSProperties} />}</button></li>)}</ol>
        <button onClick={() => go(cur + 1)} disabled={cur === scenes.length - 1} aria-label={c.next}>→</button>
        <button className="csAuto" onClick={() => setAuto((a) => !a)} aria-label={auto ? c.pause : c.play} aria-pressed={auto}>{auto ? "❚❚" : "▶"}</button>
      </nav>
    </div>
  );
}
