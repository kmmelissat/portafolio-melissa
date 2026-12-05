"use client";
import { useState } from "react";
import { useLang } from "../../Providers";
import { storyUi as u } from "@/lib/stories";

/* Números inventados: solo muestran sobre qué base cae el cálculo */
const PRICE = 100000, RATE = 0.01;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export default function LoanBug() {
  const { lang } = useLang();
  const [fixed, setFixed] = useState(false);
  const [pct, setPct] = useState(20);
  const down = (PRICE * pct) / 100, loan = PRICE - down, base = fixed ? loan : down;
  return (
    <div className={`bug ${fixed ? "fixed" : ""}`}>
      <div className="bugTabs" role="group">
        <button aria-pressed={!fixed} onClick={() => setFixed(false)}>{u.before[lang]}</button>
        <button aria-pressed={fixed} onClick={() => setFixed(true)}>{u.after[lang]}</button>
      </div>
      <p className="bugPrice"><span>{u.price[lang]}</span><b>{usd(PRICE)}</b></p>
      <div className="bugBar" style={{ gridTemplateColumns: `minmax(5.8rem, ${pct}fr) minmax(0, ${100 - pct}fr)` }}>
        <div className={fixed ? "" : "hit"}><span>{u.down[lang]}</span><b>{usd(down)}</b></div>
        <div className={fixed ? "hit" : ""}><span>{u.loan[lang]}</span><b>{usd(loan)}</b></div>
      </div>
      <label className="bugRange"><span>{u.downSlider[lang]}</span><input type="range" min={10} max={50} step={5} value={pct} onChange={(e) => setPct(+e.target.value)} aria-valuetext={`${pct}%`} /></label>
      <div className="bugResult" aria-live="polite">
        <em>{fixed ? u.right[lang] : u.wrong[lang]}</em>
        <span>{u.rate[lang]} ({RATE * 100}%) {u.applied[lang]} {fixed ? u.onLoan[lang] : u.onDown[lang]}</span>
        <b>{usd(base * RATE)}</b>
        <small>{usd(base)} × {RATE * 100}%</small>
      </div>
    </div>
  );
}
