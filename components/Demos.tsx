"use client";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { ui, Lang } from "@/lib/content";

function Vogue() {
  const [set, setSet] = useState(0);
  const data = [[40, 65, 50, 80, 60, 95], [70, 45, 88, 55, 92, 66], [55, 78, 62, 96, 48, 82]];
  useEffect(() => { const i = setInterval(() => setSet((s) => (s + 1) % 3), 2600); return () => clearInterval(i); }, []);
  return (
    <div className="demo dash">
      <div className="bars" aria-hidden>
        {data[set].map((v, i) => <motion.span key={i} animate={{ height: `${v}%` }} transition={{ type: "spring", delay: i * 0.05 }} />)}
      </div>
      <svg viewBox="0 0 300 60" aria-hidden>
        <motion.path d="M0 50 C40 45 55 15 95 25 S160 55 195 30 S260 5 300 12" fill="none" stroke="currentColor" strokeWidth="4"
          initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} transition={{ duration: 2 }} />
      </svg>
    </div>
  );
}

function Mortgage({ lang }: { lang: Lang }) {
  const [price, setPrice] = useState(120000);
  const [down, setDown] = useState(10);
  const [years, setYears] = useState(20);
  const r = 0.08 / 12, n = years * 12, loan = price * (1 - down / 100);
  const pay = (loan * r) / (1 - Math.pow(1 + r, -n));
  const money = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
  const row = (label: string, val: string, v: number, set: (n: number) => void, min: number, max: number, step: number) => (
    <label><span>{label}<b>{val}</b></span><input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(+e.target.value)} /></label>
  );
  return (
    <div className="demo calc">
      {row(ui.price[lang], money(price), price, setPrice, 50000, 400000, 5000)}
      {row(ui.down[lang], down + "%", down, setDown, 5, 50, 1)}
      {row(ui.years[lang], `${years} ${ui.yearsUnit[lang]}`, years, setYears, 5, 30, 1)}
      <p>{ui.monthly[lang]}</p>
      <motion.strong key={Math.round(pay)} initial={{ scale: 1.12 }} animate={{ scale: 1 }}>{money(pay)}</motion.strong>
    </div>
  );
}

function Punch({ lang }: { lang: Lang }) {
  const [orders, setOrders] = useState<number[]>([]);
  const [count, setCount] = useState(0);
  const add = () => { const id = count + 1; setCount(id); setOrders((o) => [id, ...o].slice(0, 3)); };
  return (
    <div className="demo shop">
      <div className="items">
        {["👟", "👜", "🧢", "🕶️"].map((e) => <motion.button key={e} whileTap={{ scale: 0.8, rotate: -12 }} whileHover={{ y: -6 }} onClick={add} aria-label={`${ui.newOrder[lang]} ${e}`}>{e}</motion.button>)}
      </div>
      <div className="toasts" aria-live="polite">
        <AnimatePresence>
          {orders.map((id) => <motion.div layout key={id} initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ opacity: 0 }}>{ui.newOrder[lang]} #{id}</motion.div>)}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Coin({ lang }: { lang: Lang }) {
  const [turn, setTurn] = useState(0);
  return (
    <div className="demo coinbox">
      <motion.button className="coin" onClick={() => setTurn((t) => t + 1)} animate={{ rotateY: turn * 1080 }} transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }} aria-label={ui.flip[lang]}>$</motion.button>
      <p>{ui.flip[lang]}</p>
    </div>
  );
}

function Tree({ lang }: { lang: Lang }) {
  const [n, setN] = useState(14);
  return (
    <div className="demo tree">
      <svg viewBox="0 0 300 240" aria-hidden>
        <path d="M145 240 L150 130 L110 90 M150 150 L200 95 M150 130 L155 70" stroke="#14230F" strokeWidth="9" fill="none" strokeLinecap="round" />
        {Array.from({ length: n }, (_, i) => {
          const a = i * 2.4, d = 14 + Math.sqrt(i) * 15;
          return <motion.ellipse key={i} cx={+(152 + Math.cos(a) * d * 1.35).toFixed(2)} cy={+(90 + Math.sin(a) * d * 0.8).toFixed(2)} rx="17" ry="10"
            fill={i % 3 ? "#5F7F45" : "#A9C28B"} stroke="#14230F" strokeWidth="2" initial={{ scale: 0 }} animate={{ scale: 1, rotate: (i * 47) % 90 - 45 }} transition={{ type: "spring", delay: i < 14 ? i * 0.04 : 0 }} />;
        })}
      </svg>
      <button className="btn" onClick={() => setN((v) => Math.min(v + 3, 56))}>{ui.plant[lang]}</button>
    </div>
  );
}

export default function Demo({ id, lang }: { id: string; lang: Lang }) {
  const D = { vogue: Vogue, propi: Mortgage, punch: Punch, balance: Coin, espino: Tree }[id]!;
  return <div className="stage"><D lang={lang} />{(id === "vogue" || id === "propi" || id === "punch") && <small>{ui.demo[lang]}</small>}</div>;
}
