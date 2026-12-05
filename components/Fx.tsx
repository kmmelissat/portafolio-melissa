"use client";
import { motion, useScroll, useTransform, useMotionValue, useSpring, MotionValue } from "motion/react";
import { useRef } from "react";
import { useSite } from "./Shell";

const ease = [0.76, 0, 0.24, 1] as const;

/* Titular que sube desde detrás de una máscara, letra por letra */
export function Rise({ text, delay = 0, as = "h1", className = "" }: { text: string; delay?: number; as?: "h1" | "h2"; className?: string }) {
  const { ready } = useSite();
  const H = motion[as];
  let n = 0;
  return (
    <H className={`rise ${className}`} aria-label={text} initial="off" whileInView={ready ? "on" : "off"} viewport={{ once: true }}>
      {text.split(" ").map((w, i) => (
        <span className="word" key={i} aria-hidden>
          {[...w].map((c, j) => <motion.span key={j} variants={{ off: { y: "115%", rotate: 8 }, on: { y: 0, rotate: 0 } }} transition={{ duration: 1, ease, delay: delay + n++ * 0.028 }}>{c}</motion.span>)}
        </span>
      ))}
    </H>
  );
}

function Word({ p, range, children }: { p: MotionValue<number>; range: [number, number]; children: string }) {
  const opacity = useTransform(p, range, [0.12, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}
/* Párrafo que se va "entintando" con el scroll */
export function Ink({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return <p ref={ref} className="ink">{words.map((w, i) => <Word key={i + w} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}</p>;
}

/* Inclinación 3D siguiendo el cursor */
export function Tilt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const rx = useSpring(useMotionValue(0), { damping: 18 }), ry = useSpring(useMotionValue(-14), { damping: 18 });
  return (
    <motion.div className={`tilt ${className}`} style={{ rotateX: rx, rotateY: ry }}
      onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); ry.set(((e.clientX - b.left) / b.width - 0.5) * 30); rx.set(-((e.clientY - b.top) / b.height - 0.5) * 24); }}
      onPointerLeave={() => { rx.set(0); ry.set(-14); }}>
      {children}
    </motion.div>
  );
}
