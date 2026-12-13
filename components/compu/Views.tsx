"use client";
/* Contenido de las ventanas: se dibuja dentro de la compu, sin páginas aparte ni animaciones */
import { useLang } from "../Providers";
import { ui, projects, pia, piaUi, pending, pendingUi } from "@/lib/content";
import { stories } from "@/lib/stories";
import { useEffect, useRef } from "react";
import Tour from "./Tour";
import { animateWindow } from "./motion";
import { Icon } from "./icons";
import dynamic from "next/dynamic";
import type { Shot } from "@/lib/shots";
import Img from "@/components/Img";
import { track } from "@/lib/track";

/* cada proyecto se descarga solo al abrirlo */
const Cine = dynamic(() => import("./Cine"));
const CinePropi = dynamic(() => import("./CinePropi"));
const CinePunch = dynamic(() => import("./CinePunch"));
const Bloome = dynamic(() => import("./Bloome"));
const Rumbo = dynamic(() => import("./Rumbo"));
const Vendly = dynamic(() => import("./Vendly"));
const Carlitos = dynamic(() => import("./Carlitos"));
const CiCd = dynamic(() => import("./CiCd"));
const Planify = dynamic(() => import("./Planify"));
const Source = dynamic(() => import("./Source"));
const Espino = dynamic(() => import("./Espino"));
const Britcham = dynamic(() => import("./Britcham"));
const Tarraula = dynamic(() => import("./Tarraula"));
const CineBoxful = dynamic(() => import("./CineBoxful"));
const CineLogi = dynamic(() => import("./CineLogi"));
const CineCampero = dynamic(() => import("./CineCampero"));
const Sobre = dynamic(() => import("./Sobre"));
const Experience = dynamic(() => import("./Experience"));

export type Media = { projects: Record<string, { shots: Shot[]; steps: Shot[] }>; pia: Shot[]; portrait: Shot };

function Pic({ shot, alt }: { shot?: Shot; alt: string }) {
  if (!shot?.src) return null;
  return shot.video ? <video key={shot.src} className="pic" src={shot.src} controls autoPlay muted loop playsInline aria-label={alt} /> : <Img className="pic" src={shot.src} alt={alt} />;
}

/* los fondos y la captura siguen al puntero */
function follow(e: React.PointerEvent<HTMLDivElement>) {
  const el = e.currentTarget, b = el.getBoundingClientRect();
  el.style.setProperty("--mx", String((e.clientX - b.left) / b.width - 0.5)); el.style.setProperty("--my", String((e.clientY - b.top) / b.height - 0.5));
}

/* color para los proyectos sin historia */
const plain: Record<string, { brand: string; ink: string; bg: string; heroBg: string; heroInk: string }> = {
  sourceai: { brand: "#E5FF4A", ink: "#12160A", bg: "#0D1008", heroBg: "#161B0B", heroInk: "#F6FAE8" },
};

function Pending({ id, name }: { id: string; name: string }) {
  const { lang } = useLang();
  return (
    <div className="pv"><div className="soon">
      <i aria-hidden><Icon id={id} /></i>
      <h1>{name}</h1>
      <p role="status">{pendingUi.title[lang]}</p>
      <div className="bar" aria-hidden><b /></div>
      <p>{pendingUi.text[lang]}</p>
    </div></div>
  );
}

/* Cada proyecto es una sola página de corrido, con el color de su marca */
function Project({ slug, media }: { slug: string; media: Media }) {
  const { lang } = useLang();
  const p = projects.find((x) => x.slug === slug)!, s = stories[slug], m = media.projects[slug];
  const th = s?.theme ?? plain[slug];
  const colors = th && { "--brand": th.brand, "--brand-ink": th.ink, "--story-bg": th.bg, "--hero-bg": th.heroBg ?? th.brand, "--hero-ink": th.heroInk ?? th.ink };
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => animateWindow(root.current!), [slug, lang]);
  const ribbon = [...p.stack, ...p.stack];
  return (
    <div className="pv" ref={root}><div className={`page1 story-${slug}`} style={colors as React.CSSProperties}>
      <div className="progress1" aria-hidden><i /></div>
      <div className={`hero1 ${m.shots[0]?.src ? "" : "solo"}`} onPointerMove={follow}>
        <div className="blobs" aria-hidden><i /><i /></div>
        <div>
          <p className="kicker">{p.name}</p>
          <h1 className="words" key={lang} aria-label={p.line[lang]}>{p.line[lang].split(" ").map((w, i) => <span key={i} aria-hidden style={{ "--i": i } as React.CSSProperties}>{w}&nbsp;</span>)}</h1>
          <p><strong>{p.role[lang]} · {p.period[lang]}</strong></p>
          <p>{p.context[lang]}</p>
          {p.url && <a className="btn" href={p.url} target="_blank" rel="noreferrer" onClick={() => track("proyecto-visita", { slug })}>{ui.visit[lang]} ↗</a>}
        </div>
        {m.shots[0]?.src && <div className="plane"><div><div className="float1"><Pic shot={m.shots[0]} alt={p.name} /></div></div></div>}
      </div>
      <div className="ribbon" aria-hidden><div>{[...ribbon, ...ribbon].map((x, i) => <span key={i}>{x}</span>)}</div></div>
      {s ? <>
        <dl className="facts1">{s.facts.filter((f) => f.value).map((f) => <div key={f.label.es}><dt>{f.label[lang]}</dt><dd>{f.value![lang]}</dd></div>)}</dl>
        <Tour title={s.tourTitle[lang]} name={p.name} steps={s.steps} shots={m.steps} />
        {s.note && <p className="note1">{s.note[lang]}</p>}
      </> : <section className="cBlock">
        {p.did.length > 0 && <><h2>{ui.did[lang]}</h2><ul>{p.did.map((d) => <li key={d.es}>{d[lang]}</li>)}</ul></>}
        {p.decisions.length > 0 && <><h2>{ui.decisions[lang]}</h2><ul>{p.decisions.map((d) => <li key={d.es}>{d[lang]}</li>)}</ul></>}
        {p.detail && <p>{p.detail[lang]}</p>}
        <p className="eyebrow">{ui.stack[lang]}: {p.stack.join(" · ")}</p>
        {m.shots.slice(1).map((x) => <Pic key={x.id} shot={x} alt={p.name} />)}
      </section>}
      {s?.feature === "pia" && <section className="pia1">
        <p className="kicker">{piaUi.featured[lang]} · {pia.name}</p>
        <h2>{pia.line[lang]}</h2>
        <p>{pia.context[lang]} {ui.myRole[lang]}: <strong>{pia.role[lang]}</strong></p>
        <ul>{pia.modules.map((x) => <li key={x.es}>{x[lang]}</li>)}</ul>
        <div className="piaGrid">{media.pia.map((x, k) => x.src && <figure key={x.id}><Pic shot={x} alt={pia.screens[k].label[lang]} /><figcaption>{pia.screens[k].label[lang]}</figcaption></figure>)}</div>
        <p>{piaUi.sample[lang]}</p>
      </section>}
    </div></div>
  );
}

export default function View({ id, media, go }: { id: string; media: Media; go: (id: string) => void }) {
  if (id === "about") return <Sobre portrait={media.portrait} />;
  if (id === "cv") return <Experience go={go} />;
  if (id === "vogue") { const m = media.projects.vogue; return <Cine slug="vogue" cover={m.shots[0]} shots={m.steps} />; }
  if (id === "propi") { const m = media.projects.propi; return <CinePropi cover={m.shots[0]} shots={m.steps} piaShots={media.pia} />; }
  if (id === "bloome") return <Bloome video={media.projects.bloome.shots[0]} />;
  if (id === "punch") { const m = media.projects.punch; return <CinePunch cover={m.shots[0]} shots={m.steps} />; }
  if (id === "sourceai") return <Source video={media.projects.sourceai.shots[0]} />;
  if (id === "rumbo") return <Rumbo />;
  if (id === "vendly") return <Vendly />;
  if (id === "cicd") return <CiCd />;
  if (id === "carlitos") return <Carlitos />;
  if (id === "planify") return <Planify />;
  if (id === "boxful") return <CineBoxful />;
  if (id === "logitrack") return <CineLogi />;
  if (id === "pollo-campero") return <CineCampero />;
  if (id === "espino") return <Espino />;
  if (id === "britcham") return <Britcham />;
  if (id === "tarraula") return <Tarraula />;
  const soon = pending.find((x) => x.slug === id);
  if (soon) return <Pending id={id} name={soon.name} />;
  return <Project slug={id} media={media} />;
}
