"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useSite, T } from "@/components/Shell";
import { Rise, Ink, Tilt } from "@/components/Fx";
import Cover from "@/components/Cover";
import Demo from "@/components/Demos";
import { ui, projects } from "@/lib/content";

export default function Story({ slug }: { slug: string }) {
  const { lang } = useSite();
  const i = projects.findIndex((p) => p.slug === slug), p = projects[i], n = projects[(i + 1) % projects.length];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 220]), rotate = useTransform(scrollYProgress, [0, 1], [0, 14]);
  return (
    <article>
      <section className="opener" ref={ref} style={{ background: p.tone, color: p.ink }}>
        <div><Rise text={p.name} className="title" /><p className="lead">{p.line[lang]}</p><p>{p.role[lang]}</p></div>
        <motion.div style={{ y, rotate }}><Tilt className="framed"><Cover p={p} /></Tilt></motion.div>
      </section>
      <section className="manifesto"><Ink key={lang} text={p.desc[lang]} /></section>
      <section className="split">
        <h2>{ui.did[lang]}</h2>
        <ul>{p.did.map((d, k) => <motion.li key={k} initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: k * 0.08, duration: 0.7 }}>{d[lang]}</motion.li>)}</ul>
        <h2>{ui.stack[lang]}</h2>
        <p className="stack">{p.stack.join(", ")}{p.url && <a className="btn" href={p.url} target="_blank" rel="noreferrer">{ui.visit[lang]}</a>}</p>
      </section>
      <section className="play"><h2>{ui.try[lang]}</h2><Demo id={p.slug} lang={lang} /></section>
      <T href={`/proyectos/${n.slug}`} label={n.name} className="nextStory" style={{ background: n.tone, color: n.ink }}><span>{ui.next[lang]}</span><strong>{n.name}</strong></T>
    </article>
  );
}
