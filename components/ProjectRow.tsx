"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useLang } from "./Providers";
import Media from "./Media";
import { ui, projects } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export const shotLabel = (i: number, lang: "es" | "en") => (i === 0 ? ui.cover[lang] : `${ui.screen[lang]} ${i}`);

export default function ProjectRow({ slug, shots }: { slug: string; shots: Shot[] }) {
  const { lang } = useLang();
  const [open, setOpen] = useState(0);
  const p = projects.find((x) => x.slug === slug)!;
  return (
    <motion.article className="row" initial={{ opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
      <div className="panel info">
        <div className="meta"><span>{p.name}</span><span>{p.period[lang]}</span></div>
        <h3>{p.line[lang]}</h3>
        <p>{p.context[lang]}</p>
        <dl>
          <div><dt>{ui.myRole[lang]}</dt><dd>{p.role[lang]}</dd></div>
          <div><dt>{ui.stack[lang]}</dt><dd>{p.stack.join(", ")}</dd></div>
        </dl>
        <Link className="pill" href={`/proyectos/${p.slug}`}>{ui.readCase[lang]} <span aria-hidden>→</span></Link>
      </div>
      <div className="panel viewer">
        <div className="stageShot"><Media key={shots[open].id} shot={shots[open]} alt={`${p.name}, ${shotLabel(open, lang)}`} /></div>
        <div className="thumbs">
          {shots.map((s, i) => (
            <button key={s.id} className={open === i ? "on" : ""} onClick={() => setOpen(i)} aria-pressed={open === i} aria-label={`${p.name}: ${shotLabel(i, lang)}`}>
              <span className="mini"><Media shot={s} alt="" /></span>
              <span>{shotLabel(i, lang)}</span>
            </button>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
