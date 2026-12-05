"use client";
import { motion } from "motion/react";

type P = { slug: string; short: string; year: string; tone: string; ink: string };
/* Portada de revista generada con código para cada proyecto */
export default function Cover({ p }: { p: P }) {
  return (
    <div className="cover" style={{ background: p.tone, color: p.ink }}>
      <span className="mast" style={{ fontSize: `${Math.min(30, 118 / p.short.length)}cqw` }}>{p.short}</span>
      <svg viewBox="0 0 200 200" aria-hidden fill="none" stroke="currentColor" strokeWidth=".7">
        <motion.g animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}>
          {Array.from({ length: 18 }, (_, i) => {
            const r = i * 10;
            if (p.slug === "vogue") return <ellipse key={i} cx="100" cy="100" rx="90" ry="28" transform={`rotate(${r} 100 100)`} />;
            if (p.slug === "propi") return <rect key={i} x="45" y="45" width="110" height="110" transform={`rotate(${r / 2} 100 100)`} />;
            if (p.slug === "punch") return <circle key={i} cx={100 + Math.cos((i * Math.PI) / 9) * 40} cy={100 + Math.sin((i * Math.PI) / 9) * 40} r="48" />;
            if (p.slug === "balance") return <ellipse key={i} cx="100" cy="100" rx={Math.max(2, 85 * Math.abs(Math.cos((i * Math.PI) / 18)))} ry="85" />;
            return <path key={i} d="M100 100 C75 70 80 30 100 12 C120 30 125 70 100 100Z" transform={`rotate(${r * 2} 100 100)`} />;
          })}
        </motion.g>
      </svg>
      <span className="foot"><b>{p.year}</b><b>Melissa Torres</b></span>
    </div>
  );
}
