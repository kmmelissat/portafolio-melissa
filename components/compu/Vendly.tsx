"use client";
/* Vendly: un día en Kawaii Corner. El cielo y el reloj van de 08:00 a 22:00 y cada hora es una escena con su propia mecánica */
import { useEffect, useRef } from "react";
import { Sora, Figtree } from "next/font/google";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import { copy, orders, shelf, fresh, chat, donut, reel, tags, files, stack, goods } from "./vendly-data";
import { Device, Shot, Sun, Moon, S, words, hl, stars } from "./vendly-bits";
import { play } from "./vendly-motion";
import "./vendly.css";
import Img from "@/components/Img";

const head = Sora({ subsets: ["latin"], preload: false, variable: "--vy-head" });
const body = Figtree({ subsets: ["latin"], preload: false, variable: "--vy-body" });

/* donut de finanzas: cada tramo es un círculo con su dash */
const R = 42, C = 2 * Math.PI * R;
const segs = donut.reduce<{ col: string; len: number; off: number }[]>((a, [col, pct]) => {
  const off = a.length ? a[a.length - 1].off + a[a.length - 1].len : 0;
  return [...a, { col, len: (pct / 100) * C, off }];
}, []);
const money = (n: number) => `$${n.toFixed(2)}`;

export default function Vendly() {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "vendly")!;
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => play(root.current!, c.acts.map((a) => a.title)), [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget, b = el.getBoundingClientRect();
    el.style.setProperty("--mx", String((e.clientX - b.left) / b.width - 0.5)); el.style.setProperty("--my", String((e.clientY - b.top) / b.height - 0.5));
  };
  const txt = (i: number) => (
    <div className="vyTxt vyGlass">
      <span className="vyTime2">{c.acts[i].time}</span>
      <h2>{c.acts[i].title}</h2>
      <p>{c.acts[i].text}</p>
      {i === 0 && <ul className="vyChips">{c.acts[0].chips!.map((x) => <li key={x}>{x}</li>)}</ul>}
    </div>
  );

  return (
    <div className={`pv vy ${head.variable} ${body.variable}`} ref={root} key={lang}>
      {/* ───── portada: la fachada de la tienda ───── */}
      <section className="vyHero"><div className="vyPin" onPointerMove={tilt}>
        <div className="vySkyH" aria-hidden><i className="vySunH"><Sun /></i><b className="vyCloud c1" /><b className="vyCloud c2" /><b className="vyCloud c3" /></div>
        <div className="vyHeroCopy">
          <Img className="vyLogo" src={`${S}logo.svg`} alt="Vendly" />
          <p className="vyKick">{c.kicker}</p>
          <h1>{c.h1[0]} <em>{c.h1[1]}</em></h1>
          <p className="vySub">{c.sub}</p>
          <p className="vyLine">{c.line}</p>
          <p className="vyMine"><strong>{p.role[lang]}</strong> · {p.period[lang]}</p>
        </div>
        <div className="vyShopWrap">
          <div className="vyShop">
            <div className="vySignBoard"><i className="ch l" /><i className="ch r" /><b>{c.sign}</b></div>
            <div className="vyAwning" aria-hidden>{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
            <div className="vyFacade">
              <div className="vyWindow">{[0, 1].map((r) => <div className="vyRow" key={r}>{goods.slice(r * 3, r * 3 + 3).map((g) => <Img key={g} src={`${S}${g}.jpg`} alt="" />)}</div>)}</div>
              <div className="vyDoor"><span className="vyOpenSign"><i className="cl">{c.closed}</i><i className="op">{c.open}</i></span><em className="vyKnob" /></div>
            </div>
            <div className="vyStreet" aria-hidden />
            <div className="vyPhoneLean"><Device className="lean"><Shot src="home" alt="Vendly" /></Device></div>
          </div>
        </div>
        <span className="vyScroll" aria-label={c.scroll} />
      </div></section>

      {/* ───── el día: un solo cielo, seis horas ───── */}
      <section className="vyDay"><div className="vyPin vyDayPin">
        <div className="vySky" aria-hidden>
          <i className="dawn" /><i className="day" /><i className="dusk" /><i className="night" />
          <span className="vyStars">{stars.map((s, i) => <b key={i} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d * 0.4}s` }} />)}</span>
          <b className="vyCloud c1" /><b className="vyCloud c2" /><b className="vyCloud c3" />
          <div className="vySun"><Sun /></div><div className="vyMoon"><Moon /></div>
        </div>
        <div className="vyClock vyGlass"><b className="vyTime">08:00</b><span className="vyActName">{c.acts[0].title}</span><span className="vyDots">{c.acts.map((a) => <i key={a.time} />)}</span></div>

        {/* 08:00 abanico de bienvenida */}
        <div className="vyAct a1"><div className="vyLay">
          {txt(0)}
          <div className="vyVis"><div className="vyFan">{["ob1", "ob2", "ob3", "ob4"].map((s, i) => <Device key={s} className="fan"><Shot src={s} bg={["#532ac8", "#2f7d32", "#e65100", "#1564c0"][i]} alt={i === 0 ? c.acts[0].title : ""} /></Device>)}</div></div>
        </div></div>

        {/* 10:20 tablero de pedidos */}
        <div className="vyAct a2"><div className="vyLay">
          {txt(1)}
          <div className="vyVis">
            <div className="vyBoard vyGlass">
              <div className="vyColHead">{c.cols.map((x) => <span key={x}>{x}</span>)}</div>
              <div className="vyLanes">
                {orders.map(([id, who, total, n, col], i) => (
                  <div key={id} className="vyOrd" style={{ top: `${i * 25}%`, left: `${col * 25}%` }}>
                    <div><small>{id}</small><b>{who}</b><span>{money(total)} · {c.item(n)}</span><u aria-hidden>✓</u></div>
                  </div>
                ))}
              </div>
              <span className="vyToast">{c.toast} <b>{money(orders[0][2])}</b></span>
            </div>
            <Device className="side hideSm"><Shot src="order-actions" alt="" /><span className="vyTap" aria-hidden /></Device>
          </div>
        </div></div>

        {/* 12:40 estante */}
        <div className="vyAct a3"><div className="vyLay">
          {txt(2)}
          <div className="vyVis">
            <div className="vyShelf">
              {[...shelf, [fresh, c.shelf.fresh, 0, -1] as [string, string, number, number]].map(([img, name, price, stock], i) => (
                <div key={name} className={`vyGood${stock < 0 ? " new" : ""}${stock === 0 ? " out" : ""}`}>
                  <Img src={`${S}${img}.jpg`} alt="" />
                  <b>{name}</b>
                  {stock >= 0 ? <><span>{money(price)}</span><em className="vyStock"><i style={{ "--w": `${Math.min(100, stock * 3)}%` } as React.CSSProperties} /></em><small>{c.shelf.stock}: {stock}</small></> : <span>✦ ✦ ✦</span>}
                  {stock === 0 && <u className="vyOut">{c.shelf.out}</u>}
                </div>
              ))}
              <i className="vyPlank p1" aria-hidden /><i className="vyPlank p2" aria-hidden />
            </div>
            <Device className="side hideSm"><Shot src="add" alt="" /></Device>
          </div>
        </div></div>

        {/* 15:00 cuentas */}
        <div className="vyAct a4"><div className="vyLay">
          {txt(3)}
          <div className="vyVis">
            <div className="vyMoney">
              <div className="vyChart vyGlass">
                <small>{c.money.trend}</small>
                <p className="vyBig"><span>{c.money.rev}</span>$<b className="vyRevNum">15,420.50</b></p>
                <svg viewBox="0 0 260 100" aria-hidden>
                  <path className="area" d="M8 88C40 84 52 70 82 66S130 78 160 52 210 30 252 14V100H8Z" />
                  <path className="line" pathLength={1} d="M8 88C40 84 52 70 82 66S130 78 160 52 210 30 252 14" />
                  {[[8, 88], [82, 66], [160, 52], [252, 14]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" />)}
                </svg>
                <p className="vyNet"><span>{c.money.net}</span>$<b className="vyNetNum">6,670.25</b></p>
              </div>
              <div className="vyDonut vyGlass">
                <small>{c.money.pay}</small>
                <svg viewBox="0 0 120 120" aria-hidden>
                  {segs.map((s, i) => <circle key={i} className="seg" cx="60" cy="60" r={R} stroke={s.col} strokeDasharray={`${s.len} ${C}`} strokeDashoffset={-s.off} />)}
                </svg>
                <ul>{donut.map(([col, pct]) => <li key={col}><i style={{ background: col }} />{pct}%</li>)}</ul>
              </div>
            </div>
            <Device className="side hideSm"><Shot src="finances" alt="" /></Device>
          </div>
        </div></div>

        {/* 17:20 chat */}
        <div className="vyAct a5"><div className="vyLay">
          {txt(4)}
          <div className="vyVis">
            <Device className="side hideSm"><Shot src="customers" alt="" /></Device>
            <div className="vyChat vyGlass">
              <header><i>A</i><div><b>{c.chat.name}</b><small>{c.chat.tag} · {c.chat.online}</small></div></header>
              <div className="vyMsgs">
                {chat.map(([who, text], i) => <p key={i} className={`vyMsg ${who}`}>{text}</p>)}
                <p className="vyTyping" aria-hidden><i /><i /><i /></p>
              </div>
            </div>
          </div>
        </div></div>

        {/* 19:40 noche */}
        <div className="vyAct a6"><div className="vyLay">
          {txt(5)}
          <div className="vyVis">
            <div className="vyNight">
              {["dark-home", "dark-products", "dark-donut"].map((s, i) => <Device key={s} className={`night n${i}`}><Shot src={s} bg="#1e1e1e" alt={i === 1 ? c.acts[5].title : ""} /></Device>)}
              <div className="vySumm vyGlass"><b className="vyN12">12</b><span>{c.night.orders}</span></div>
              <div className="vySumm vyGlass r"><b>$<i className="vyN798">798.74</i></b><span>{c.night.revenue}</span></div>
              <span className="vyClosedSign"><i className="ch" />{c.closed}</span>
            </div>
          </div>
        </div></div>
        <div className="vyBarDay" aria-hidden><i /></div>
      </div></section>

      {/* ───── pasillo horizontal ───── */}
      <section className="vyReel"><div className="vyPin">
        <h2 className="vyHead" aria-label={c.reelTitle.join(" ")}>{words(c.reelTitle.join(" "))}</h2>
        <div className="vyTrack">
          {reel.map((r, i) => (
            <figure key={r.shot} className={`vyItem ${i % 2 ? "dn" : "up"}`}>
              <Device className="reel"><Shot src={r.shot} bg={r.bg} alt={r.title[lang]} /></Device>
              <figcaption><b>{String(i + 1).padStart(2, "0")}</b><h3>{r.title[lang]}</h3><p>{r.text[lang]}</p></figcaption>
            </figure>
          ))}
        </div>
        <p className="vyHint" aria-hidden>{c.reelHint} →</p>
      </div></section>

      {/* ───── etiquetas de precio ───── */}
      <section className="vyTags"><div className="vyPin">
        <h2 className="vyHead" aria-label={c.tagsTitle.join(" ")}>{words(c.tagsTitle.join(" "))}</h2>
        <div className="vyRope" aria-hidden />
        <ul className="vyTagRow">{tags.map((t, i) => (
          <li key={t.n} style={{ "--c": t.color, "--d": `${i * -0.7}s` } as React.CSSProperties}>
            <div className="vySwing"><i className="str" /><div className="vyTag"><b data-to={t.n.replace(/\D/g, "")} data-suf={t.n.replace(/\d/g, "")}>{t.n}</b><span>{t.label[lang]}</span></div></div>
          </li>
        ))}</ul>
      </div></section>

      {/* ───── editor ───── */}
      <section className="vyCode"><div className="vyPin">
        <h2 className="vyHead" aria-label={c.codeTitle.join(" ")}>{words(c.codeTitle.join(" "))}</h2>
        <div className="vyEditor">
          <div className="vyTabs" role="tablist">{files.map((f, i) => <span key={f.name} role="tab" aria-selected={i === 0}>{f.name}</span>)}</div>
          <div className="vyFiles">{files.map((f) => (
            <pre key={f.name} className="vyFile"><code>{f.lines.map((l, i) => <span key={i} className="vyLn"><u>{i + 1}</u><span>{hl(l) || " "}</span></span>)}</code></pre>
          ))}</div>
          <p className="vyFileNote" aria-live="polite">{files.map((f) => <span key={f.name}>{f.note[lang]}</span>)}</p>
        </div>
        <p className="vyCodeNote">{c.codeNote}</p>
      </div></section>

      {/* ───── cierre ───── */}
      <footer className="vyEnd">
        <h2>{c.foot}</h2>
        <p>{c.mine}</p>
        <p className="vyStack" aria-label={ui.stack[lang]}>{stack.map((s, i) => <span key={s} style={{ "--r": `${((i * 37) % 7) - 3}deg` } as React.CSSProperties}>{s}</span>)}</p>
        {p.url && <a className="vyLink" href={p.url} target="_blank" rel="noreferrer">{c.github} <span aria-hidden>↗</span></a>}
      </footer>
    </div>
  );
}
