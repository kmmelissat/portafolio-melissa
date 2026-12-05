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
        <div className="infoFoot"><Link className="pill" href={`/proyectos/${p.slug}`}>{ui.readCase[lang]} <span aria-hidden>→</span></Link><span>{p.role[lang]}</span></div>
      </div>
      <div className="panel viewer">
        {shots.map((s, i) => (
          <button key={s.id} className={`view ${open === i ? "open" : ""}`} onClick={() => setOpen(i)} aria-pressed={open === i} aria-label={`${p.name}: ${shotLabel(i, lang)}`}>
            <Media shot={s} alt={`${p.name}, ${shotLabel(i, lang)}`} />
            <span className="tag">{shotLabel(i, lang)}{open !== i && <span aria-hidden>+</span>}</span>
          </button>
        ))}
      </div>
    </motion.article>
  );
}
