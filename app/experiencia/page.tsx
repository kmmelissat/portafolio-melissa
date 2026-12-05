"use client";
import { useRef } from "react";
import { motion, useScroll } from "motion/react";
import { useSite } from "@/components/Shell";
import { Rise } from "@/components/Fx";
import { ui, path, tools } from "@/lib/content";

export default function Cv() {
  const { lang } = useSite();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.6"] });
  return (
    <section className="page">
      <Rise key={lang} text={ui.cvTitle[lang]} className="title" />
      <button className="btn noprint" onClick={() => window.print()}>{ui.print[lang]}</button>
      <div className="timeline" ref={ref}>
        <motion.i style={{ scaleY: scrollYProgress }} />
        {path.map((s) => (
          <motion.div key={s.what} initial={{ opacity: 0, x: 90 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <p><em>{s.when[lang]}</em></p><h2>{s.what}</h2><p>{s.detail[lang]}</p>
          </motion.div>
        ))}
      </div>
      <h2 className="sub">{ui.tools[lang]}</h2>
      <ul className="toolbox">{tools.map((t, i) => <motion.li key={t} initial={{ opacity: 0, rotateX: -90 }} whileInView={{ opacity: 1, rotateX: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }}>{t}</motion.li>)}</ul>
    </section>
  );
}
