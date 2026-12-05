"use client";
import { useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring } from "motion/react";
import { useSite, T } from "@/components/Shell";
import { Rise } from "@/components/Fx";
import ParticleCard from "@/components/ParticleCard";
import { ui, projects } from "@/lib/content";

export default function Work() {
  const { lang } = useSite();
  const [hover, setHover] = useState<number | null>(null);
  const x = useSpring(useMotionValue(0), { damping: 22 }), y = useSpring(useMotionValue(0), { damping: 22 });
  return (
    <section className="page" onPointerMove={(e) => { x.set(e.clientX + 30); y.set(e.clientY - 180); }}>
      <Rise key={lang} text={ui.work[lang]} className="title" />
      <ul className="index">
        {projects.map((p, i) => (
          <motion.li key={p.slug} initial={{ opacity: 0, x: -80 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
            <T href={`/proyectos/${p.slug}`} label={p.name}>
              <div className="thumb"><ParticleCard p={p} /></div>
              <h2>{p.name}</h2><span>{p.role[lang]}</span>
            </T>
          </motion.li>
        ))}
      </ul>
      <AnimatePresence>
        {hover !== null && (
          <motion.div className="peek" key={hover} style={{ x, y }} initial={{ scale: 0.4, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 6, opacity: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
            <ParticleCard p={projects[hover]} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
