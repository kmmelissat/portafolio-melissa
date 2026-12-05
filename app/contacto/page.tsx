"use client";
import { useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useSite } from "@/components/Shell";
import { Rise } from "@/components/Fx";
import { ui, links } from "@/lib/content";

export default function Contact() {
  const { lang } = useSite();
  const [done, setDone] = useState(false);
  const x = useSpring(useMotionValue(0)), y = useSpring(useMotionValue(0));
  const copy = async () => { try { await navigator.clipboard.writeText(links.email); setDone(true); } catch {} };
  return (
    <section className="page contact">
      <Rise key={lang} text={ui.contactTitle[lang]} className="title" />
      <p>{ui.contactText[lang]}</p>
      {links.email ? (
        <motion.button className="orb" style={{ x, y }} onClick={copy} whileTap={{ scale: 0.9 }}
          onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - b.left - b.width / 2) * 0.5); y.set((e.clientY - b.top - b.height / 2) * 0.5); }}
          onPointerLeave={() => { x.set(0); y.set(0); }}>{done ? ui.copied[lang] : ui.copy[lang]}</motion.button>
      ) : <p><em>{ui.soon[lang]}</em></p>}
      <div className="social">
        {links.github && <a className="btn" href={links.github}>GitHub</a>}
        {links.linkedin && <a className="btn" href={links.linkedin}>LinkedIn</a>}
      </div>
    </section>
  );
}
