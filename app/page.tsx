"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useSite, T } from "@/components/Shell";
import { Rise, Ink, Tilt } from "@/components/Fx";
import Cover from "@/components/Cover";
import { ui, projects, tools, pillars } from "@/lib/content";

function Hero() {
  const { lang, ready } = useSite();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(p, [0, 1], [0, 260]), scale = useTransform(p, [0, 1], [1, 0.8]);
  const left = useTransform(p, [0, 1], ["0%", "-30%"]), right = useTransform(p, [0, 1], ["0%", "30%"]);
  return (
    <section className="hero" ref={ref}>
      <motion.div className="big l" style={{ x: left }}><Rise text="Melissa" delay={0.1} /></motion.div>
      <motion.div className="fan" style={{ y, scale }}>
        {[3, 1, 0].map((n, i) => (
          <motion.div key={n} className="leaf" initial={{ y: 500, rotate: 0, x: 0 }} animate={ready ? { y: 0, rotate: [-14, 12, -1][i], x: ["-62%", "62%", "0%"][i] } : {}} transition={{ duration: 1.3, delay: 0.3 + i * 0.15, ease: [0.16, 1, 0.3, 1] }}>
            <Tilt><Cover p={projects[n]} /></Tilt>
          </motion.div>
        ))}
      </motion.div>
      <motion.div className="big r" style={{ x: right }}><Rise text="Torres" delay={0.45} /></motion.div>
      <div className="heroFoot"><p>{ui.role[lang]}<br />{ui.place[lang]}</p><motion.p animate={{ y: [0, 9, 0] }} transition={{ repeat: Infinity, duration: 2 }}>{ui.scroll[lang]} ↓</motion.p></div>
    </section>
  );
}

/* El scroll vertical mueve las portadas en horizontal */
function Gallery() {
  const { lang } = useSite();
  const ref = useRef<HTMLElement>(null), track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  useEffect(() => {
    const m = () => setDist(Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth));
    m(); window.addEventListener("resize", m); return () => window.removeEventListener("resize", m);
  }, [lang]);
  const { scrollYProgress } = useScroll({ target: ref });
  const x = useTransform(scrollYProgress, (v) => -v * dist);
  return (
    <section className="gallery" ref={ref} style={{ height: `calc(100vh + ${dist}px)` }}>
      <div className="pin">
        <motion.div className="track" ref={track} style={{ x }}>
          <h2>{ui.inside[lang]}</h2>
          {projects.map((p) => (
            <T key={p.slug} href={`/proyectos/${p.slug}`} label={p.name} className="item">
              <Tilt><Cover p={p} /></Tilt>
              <h3>{p.line[lang]}</h3><span>{ui.read[lang]}</span>
            </T>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default function Home() {
  const { lang } = useSite();
  return (
    <>
      <Hero />
      <section className="manifesto"><Ink key={lang} text={ui.manifesto[lang]} /></section>
      <Gallery />
      <div className="ribbon" aria-hidden>{[0, 1].map((r) => <div key={r} className={r ? "rev" : ""}>{[0, 1].map((k) => <span key={k}>{tools.map((t) => <b key={t}>{t} <em>✦</em></b>)}</span>)}</div>)}</div>
      <section className="pillars">
        {pillars.map((x, i) => (
          <motion.div key={i} initial={{ clipPath: "inset(100% 0 0 0)" }} whileInView={{ clipPath: "inset(0% 0 0 0)" }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 1, delay: i * 0.15, ease: [0.76, 0, 0.24, 1] }}>
            <h3>{x.title[lang]}</h3><p>{x.text[lang]}</p>
          </motion.div>
        ))}
      </section>
      <T href="/contacto" label={ui.contact[lang]} className="cta"><Rise key={lang} as="h2" text={ui.contactTitle[lang]} /></T>
    </>
  );
}
