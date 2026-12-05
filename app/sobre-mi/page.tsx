"use client";
import { motion } from "motion/react";
import { useSite } from "@/components/Shell";
import { Rise, Ink, Tilt } from "@/components/Fx";
import { ui, pillars } from "@/lib/content";

export default function About() {
  const { lang } = useSite();
  return (
    <>
      <section className="page aboutTop">
        <Rise key={lang} text={ui.aboutTitle[lang]} className="title" />
        {/* Para poner tu foto: guardala en public/melissa.jpg y cambiá el contenido de .portrait por <img src="/melissa.jpg" alt="Melissa" /> */}
        <Tilt className="portrait"><div><motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 24, ease: "linear" }}>✦</motion.span><b>MT</b></div></Tilt>
      </section>
      <section className="manifesto"><Ink key={lang} text={ui.aboutText[lang]} /></section>
      <section className="stackCards">
        {pillars.map((p, i) => <div key={i} style={{ top: `${110 + i * 34}px` }}><h2>{p.title[lang]}</h2><p>{p.text[lang]}</p></div>)}
      </section>
    </>
  );
}
