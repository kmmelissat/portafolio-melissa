"use client";
/* Contenido de las ventanas: se dibuja dentro de la compu, sin páginas aparte ni animaciones */
import { useLang } from "../Providers";
import { ui, pillars, path, tools, links, projects, pia, piaUi } from "@/lib/content";
import { stories } from "@/lib/stories";
import { useEffect, useRef } from "react";
import Tour from "./Tour";
import { animateWindow } from "./motion";
import Cine from "./Cine";
import CinePropi from "./CinePropi";
import CinePunch from "./CinePunch";
import Bloome from "./Bloome";
import Source from "./Source";
import type { Shot } from "@/lib/shots";

export type Media = { projects: Record<string, { shots: Shot[]; steps: Shot[] }>; pia: Shot[]; portrait: Shot };

function Pic({ shot, alt }: { shot?: Shot; alt: string }) {
  if (!shot?.src) return null;
  return shot.video ? <video key={shot.src} className="pic" src={shot.src} controls autoPlay muted loop playsInline aria-label={alt} /> : <img className="pic" src={shot.src} alt={alt} />;
}

/* los fondos y la captura siguen al puntero */
function follow(e: React.PointerEvent<HTMLDivElement>) {
  const el = e.currentTarget, b = el.getBoundingClientRect();
  el.style.setProperty("--mx", String((e.clientX - b.left) / b.width - 0.5)); el.style.setProperty("--my", String((e.clientY - b.top) / b.height - 0.5));
}

/* color para los proyectos sin historia */
const plain: Record<string, { brand: string; ink: string; bg: string; heroBg: string; heroInk: string }> = {
  sourceai: { brand: "#E5FF4A", ink: "#12160A", bg: "#0D1008", heroBg: "#161B0B", heroInk: "#F6FAE8" },
  espino: { brand: "#4FA866", ink: "#06140A", bg: "#0B160E", heroBg: "#163522", heroInk: "#EFFAF0" },
};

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
          {p.url && <a className="btn" href={p.url} target="_blank" rel="noreferrer">{ui.visit[lang]} ↗</a>}
        </div>
        {m.shots[0]?.src && <div className="plane"><div><div className="float1"><Pic shot={m.shots[0]} alt={p.name} /></div></div></div>}
      </div>
      <div className="ribbon" aria-hidden><div>{[...ribbon, ...ribbon].map((x, i) => <span key={i}>{x}</span>)}</div></div>
      {s ? <>
        <dl className="facts1">{s.facts.filter((f) => f.value).map((f) => <div key={f.label.es}><dt>{f.label[lang]}</dt><dd>{f.value![lang]}</dd></div>)}</dl>
        <Tour title={s.tourTitle[lang]} name={p.name} steps={s.steps} shots={m.steps} />
        {s.note && <p className="note1">{s.note[lang]}</p>}
      </> : <section className="block">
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

function Page({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => animateWindow(root.current!), []);
  return <div className="pv" ref={root}><article>{children}</article></div>;
}

function About({ portrait }: { portrait: Shot }) {
  const { lang } = useLang();
  return <Page>
    <h1>{ui.aboutTitle[lang]}</h1><p>{ui.aboutText[lang]}</p>
    <Pic shot={portrait} alt="Melissa Torres" />
    <dl>{pillars.map((x) => <div key={x.title.es}><dt>{x.title[lang]}</dt><dd>{x.text[lang]}</dd></div>)}</dl>
  </Page>;
}

function Experience() {
  const { lang } = useLang();
  return <Page>
    <h1>{ui.cvTitle[lang]}</h1>
    <dl>{path.map((s) => <div key={s.what}><dt>{s.when[lang]}</dt><dd><strong>{s.what}</strong><br />{s.detail[lang]}</dd></div>)}</dl>
    <h2>{ui.tools[lang]}</h2><p>{tools.join(" · ")}</p>
  </Page>;
}

function Contact() {
  const { lang } = useLang();
  const rows = [[ui.email[lang], links.email && `mailto:${links.email}`, links.email], ["GitHub", links.github, links.github], ["LinkedIn", links.linkedin, links.linkedin]];
  return <Page>
    <h1>{ui.contactTitle[lang]}</h1><p>{ui.contactText[lang]}</p>
    <dl>{rows.map(([label, href, text]) => <div key={label}><dt>{label}</dt><dd>{href ? <a href={href} target="_blank" rel="noreferrer">{text}</a> : ui.soon[lang]}</dd></div>)}</dl>
  </Page>;
}

export default function View({ id, media }: { id: string; media: Media }) {
  if (id === "about") return <About portrait={media.portrait} />;
  if (id === "cv") return <Experience />;
  if (id === "contact") return <Contact />;
  if (id === "vogue") { const m = media.projects.vogue; return <Cine slug="vogue" cover={m.shots[0]} shots={m.steps} />; }
  if (id === "propi") { const m = media.projects.propi; return <CinePropi cover={m.shots[0]} shots={m.steps} piaShots={media.pia} />; }
  if (id === "bloome") return <Bloome video={media.projects.bloome.shots[0]} />;
  if (id === "punch") { const m = media.projects.punch; return <CinePunch cover={m.shots[0]} shots={m.steps} />; }
  if (id === "sourceai") return <Source video={media.projects.sourceai.shots[0]} />;
  return <Project slug={id} media={media} />;
}
