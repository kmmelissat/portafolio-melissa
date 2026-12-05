"use client";
import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { useLang } from "../Providers";
import { heroUi as u } from "@/lib/hero";

function Propi() {
  const { lang } = useLang();
  const [income, setIncome] = useState(1800);
  const price = Math.round((income * 0.3 * 140) / 1000) * 1000;
  const k = 0.55 + ((income - 800) / 4200) * 0.55;
  return (
    <>
      <p className="hpSmall">{u.upTo[lang]}</p>
      <p className="hpBig">${price.toLocaleString("en-US")}</p>
      <svg className="house" viewBox="0 0 120 70" aria-hidden><path d="M0 69h120" stroke="currentColor" strokeOpacity=".35" />
        <g style={{ transform: `scale(${k})`, transformOrigin: "60px 69px" }}><path fill="currentColor" d="M32 69V33L60 9l28 24v36H68V48H52v21z" /></g></svg>
      <label className="hpRange"><span>{u.income[lang]} <b>${income.toLocaleString("en-US")}</b></span><input type="range" min={800} max={5000} step={100} value={income} onChange={(e) => setIncome(+e.target.value)} /></label>
      <p className="hpNote">{u.calc[lang]}</p>
    </>
  );
}

const leaves = [[60, 38, 17], [43, 48, 13], [78, 47, 14], [50, 25, 12], [73, 27, 12], [31, 35, 10], [90, 34, 10], [62, 11, 11]];
function Espino() {
  const { lang } = useLang();
  const [n, setN] = useState(1);
  return (
    <>
      <button className="tree" onClick={() => setN((v) => (v >= leaves.length ? 1 : v + 1))} aria-label={u.grow[lang]}>
        <svg viewBox="0 0 120 110" aria-hidden><path d="M10 106h100" stroke="#14230F" strokeWidth="2" />
          <g className="grow" style={{ transform: `scale(${0.5 + n * 0.0625})`, transformOrigin: "60px 106px" }}>
            <path d="M55 106l2-42-15-14 3-3 13 12 1-18h4v22l13-13 3 3-15 16 2 37z" fill="#14230F" />
            {leaves.map(([x, y, r], i) => <circle key={i} className={i < n ? "leaf on" : "leaf"} cx={x} cy={y} r={r} fill={i % 2 ? "#22D478" : "#17a85d"} />)}
          </g></svg>
      </button>
      <p className="hpNote">{u.tree[lang]}</p>
    </>
  );
}

function Punch() {
  const { lang } = useLang();
  const [store, setStore] = useState(false);
  const [pay, setPay] = useState<"cash" | "digital">("cash");
  const vase = <svg viewBox="0 0 60 70" aria-hidden><path d="M30 34C28 22 20 16 16 14M30 34V8M30 34c2-10 10-16 15-18" stroke="#2f6b3a" strokeWidth="2" fill="none" /><circle cx="16" cy="13" r="5" fill="#ff6a2b" /><circle cx="30" cy="8" r="5" fill="#fff" /><circle cx="46" cy="15" r="5" fill="#ff6a2b" /><path d="M23 33h14l-2 7c8 5 10 11 8 19-1 6-4 9-6 10H23c-2-1-5-4-6-10-2-8 0-14 8-19z" fill="#1c1503" /></svg>;
  return (
    <>
      <div className={`flip ${store ? "on" : ""}`}>
        <div className="face front" inert={store}><div className="postHead"><i /><span>tienda.ejemplo</span></div><div className="pic">{vase}</div><p>{u.post[lang]}</p></div>
        <div className="face back" inert={!store}><div className="prod"><div className="pic">{vase}</div><div><strong>{u.vase[lang]}</strong><b>$18.00</b></div></div>
          <div className="payRow" role="group">{(["cash", "digital"] as const).map((k) => <button key={k} aria-pressed={pay === k} onClick={() => setPay(k)}>{u[k][lang]}</button>)}</div>
          <p>{u.sample[lang]}</p></div>
      </div>
      <button className="hpAction" onClick={() => setStore(!store)}>{store ? u.toPost[lang] : u.toStore[lang]}</button>
    </>
  );
}

function Balance() {
  const { lang } = useLang();
  const [spent, setSpent] = useState(false);
  const [value, setValue] = useState(240);
  const reduced = useReducedMotion();
  useEffect(() => {
    const to = spent ? 235.5 : 240;
    if (reduced) return setValue(to);
    const a = animate(value, to, { duration: 0.7, onUpdate: setValue });
    return () => a.stop();
  }, [spent, reduced]);
  return (
    <>
      <p className="hpSmall">{u.balance[lang]}</p>
      <p className="hpBig" aria-live="polite">${value.toFixed(2)}</p>
      {spent
        ? <div className="entry"><span>{u.saved[lang]}<br /><b>Café −$4.50</b></span><button onClick={() => setSpent(false)}>{u.again[lang]}</button></div>
        : <button className="notif" onClick={() => setSpent(true)}><span>{u.notif[lang]}</span><small>{u.tap[lang]}</small></button>}
      <p className="hpNote">{u.fake[lang]}</p>
    </>
  );
}

const data = { sales: [42, 55, 48, 70, 62, 84, 96], ads: [80, 62, 70, 45, 52, 38, 30], events: [20, 65, 30, 90, 25, 74, 48] };
function Vogue() {
  const { lang } = useLang();
  const [f, setF] = useState<keyof typeof data>("sales");
  return (
    <>
      <div className="bars" aria-hidden>{data[f].map((v, i) => <i key={i} style={{ height: `${v}%`, transitionDelay: `${i * 35}ms` }} />)}</div>
      <div className="filters" role="group">{(Object.keys(data) as (keyof typeof data)[]).map((k) => <button key={k} aria-pressed={f === k} onClick={() => setF(k)}>{u[k][lang]}</button>)}</div>
      <p className="hpNote">{u.fake[lang]}</p>
    </>
  );
}

/* home: posición de reposo como fracción del espacio libre; angle: inclinación en grados */
export const pieces = [
  { slug: "propi", name: "Propi", bg: "#0f3524", ink: "#6ee79c", angle: -4, Body: Propi },
  { slug: "espino", name: "El Espino", bg: "#bef6af", ink: "#14230f", angle: 3, Body: Espino },
  { slug: "punch", name: "Punch", bg: "#ffd43b", ink: "#1c1503", angle: 5, Body: Punch },
  { slug: "balance", name: "Balance", bg: "linear-gradient(135deg,#ff6fae,#ffab6b)", ink: "#2b0a10", angle: 3, Body: Balance },
  { slug: "vogue", name: "Dashboard Vogue", bg: "#ece7df", ink: "#0b0b0b", angle: -4, Body: Vogue },
];
