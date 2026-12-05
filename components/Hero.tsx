"use client";
import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform, MotionValue } from "motion/react";
import { useLang } from "./Providers";
import DropImage from "./DropImage";
import DropTitle from "./DropTitle";
import { gsap } from "@/lib/fx/scroll";
import { ui } from "@/lib/content";
import type { Shot } from "@/lib/shots";

/* left/top en %, ancho en vw, depth: 1 = cerca, 0 = lejos */
const places = [
  { left: 3, top: 14, w: 19, depth: 1 }, { left: 74, top: 11, w: 17, depth: 0.8 }, { left: 79, top: 54, w: 20, depth: 1 },
  { left: 7, top: 65, w: 15, depth: 0.7 }, { left: 55, top: 75, w: 12, depth: 0.45 },
  { left: 29, top: 7, w: 10, depth: 0.2 }, { left: 27, top: 79, w: 9, depth: 0.15 }, { left: 64, top: 3, w: 8, depth: 0.1 },
];

function Float({ shot, i, mx, my, scroll }: { shot: Shot; i: number; mx: MotionValue<number>; my: MotionValue<number>; scroll: MotionValue<number> }) {
  const p = places[i];
  const x = useTransform(mx, (v) => v * (12 + p.depth * 55));
  const y = useTransform([my, scroll], ([m, s]: number[]) => m * (8 + p.depth * 40) - s * p.depth * 260);
  return (
    <motion.div className={`float f${i}`} style={{ left: `${p.left}%`, top: `${p.top}%`, "--w": `${p.w}vw`, x, y, zIndex: Math.round(p.depth * 10) } as never}>
      <motion.div className="frame" initial={{ opacity: 0, scale: 0.86 }} animate={{ opacity: 0.35 + p.depth * 0.65, scale: 1 }} transition={{ duration: 1.1, delay: 0.15 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}>
        <DropImage shot={shot} alt="" delay={0.5 + i * 0.18} />
      </motion.div>
    </motion.div>
  );
}

export default function Hero({ shots }: { shots: Shot[] }) {
  const { lang } = useLang();
  const rawX = useMotionValue(0), rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 }), my = useSpring(rawY, { stiffness: 60, damping: 18 });
  const parallax = useMotionValue(0);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scroll = gsap.to({}, { scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", onUpdate: (self) => parallax.set(self.progress) } });
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; rawX.set(0.5 - e.clientX / innerWidth); rawY.set(0.5 - e.clientY / innerHeight); };
    addEventListener("pointermove", move);
    return () => { scroll.scrollTrigger?.kill(); scroll.kill(); removeEventListener("pointermove", move); };
  }, [rawX, rawY, parallax]);
  return (
    <section className="hero" ref={section}>
      <header className="top"><span>Melissa Torres</span><span>{ui.role[lang]} · {ui.place[lang]}</span></header>
      <div className="field" aria-hidden>{shots.map((s, i) => <Float key={s.id} shot={s} i={i} mx={mx} my={my} scroll={parallax} />)}</div>
      <div className="intro">
        <DropTitle text={ui.headline[lang]} />
        <p>{ui.subtitle[lang]}</p>
        <a className="pill" href="#proyectos">{ui.seeWork[lang]} <span aria-hidden>↓</span></a>
      </div>
    </section>
  );
}
