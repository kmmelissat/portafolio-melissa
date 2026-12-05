"use client";
import { useEffect, useRef } from "react";

type P = { slug: string; short: string; year: string };
type V = [number, number, number];
const r = (a = 1) => (Math.random() - 0.5) * 2 * a;
const TAU = Math.PI * 2;

/* Un objeto de puntos distinto por proyecto */
const objects: Record<string, (i: number) => V> = {
  vogue: (i) => { const b = i % 4, h = [0.7, 1.15, 0.9, 1.55][b]; return [-0.75 + b * 0.5 + r(0.15), 0.8 - Math.random() * h, r(0.15)]; },
  propi: (i) => { // casa
    if (i % 3 === 0) { const x = r(); return [x * 0.95, -0.15 - (1 - Math.abs(x)) * 0.75, r(0.6)]; }
    const f = Math.random(); return f < 0.5 ? [Math.sign(r()) * 0.72, -0.15 + Math.random(), r(0.6)] : [r(0.72), -0.15 + Math.random(), Math.sign(r()) * 0.6];
  },
  punch: (i) => { // bolsa de compras
    if (i % 6 === 0) { const a = Math.random() * Math.PI; return [Math.cos(a) * 0.36, -0.35 - Math.sin(a) * 0.5, Math.sign(r()) * 0.3]; }
    return Math.random() < 0.55 ? [r(0.7), -0.35 + Math.random() * 1.2, Math.sign(r()) * 0.35] : [Math.sign(r()) * 0.7, -0.35 + Math.random() * 1.2, r(0.35)];
  },
  balance: (i) => { // moneda
    const a = Math.random() * TAU;
    if (i % 4 === 0) return [Math.cos(a) * 0.92, Math.sin(a) * 0.92, r(0.14)];
    if (i % 4 === 1) return [Math.cos(a) * 0.62, Math.sin(a) * 0.62, Math.sign(r()) * 0.14];
    const d = Math.sqrt(Math.random()) * 0.92; return [Math.cos(a) * d, Math.sin(a) * d, Math.sign(r()) * 0.14];
  },
  espino: (i) => { // árbol
    if (i % 5 === 0) return [r(0.09), 0.1 + Math.random() * 0.85, r(0.09)];
    const a = Math.random() * TAU, z = r(), d = Math.sqrt(1 - z * z) * (0.75 + Math.random() * 0.2); return [Math.cos(a) * d, -0.3 + z * 0.68, Math.sin(a) * d];
  },
};

export default function ParticleCard({ p }: { p: P }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pts = Array.from({ length: 1100 }, (_, i) => ({ v: objects[p.slug](i), color: ["#ff3d9a", "#8b5cf6", "#ffb48a"][(i * 7) % 3], phase: Math.random() * TAU }));
    let raf = 0, on = false;
    const draw = (ms: number) => {
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(devicePixelRatio, 2);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.globalCompositeOperation = "lighter";
      const t = still ? 0.6 : ms / 1000, a = t * 0.55, s = w * 0.34;
      for (const q of pts) {
        const [x, y, z] = q.v, rx = x * Math.cos(a) + z * Math.sin(a), rz = z * Math.cos(a) - x * Math.sin(a);
        const k = 3.2 / (3.2 + rz), px = Math.max(1, w * 0.008 * k);
        g.globalAlpha = Math.min(1, 0.35 + (k - 0.75) * 1.4 + 0.15 * Math.sin(t * 2 + q.phase));
        g.fillStyle = q.color;
        g.fillRect(w / 2 + rx * s * k, h * 0.54 + (y + 0.025 * Math.sin(t * 1.5 + q.phase)) * s * k, px, px);
      }
      if (on && !still) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); on = e.isIntersecting; if (on) raf = requestAnimationFrame(draw); });
    io.observe(c);
    return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); };
  }, [p.slug]);
  return (
    <div className="pcard">
      <canvas ref={ref} aria-hidden />
      <span className="mast" style={{ fontSize: `${Math.min(17, 112 / p.short.length)}cqw` }}>{p.short}</span>
      <span className="foot">{p.year}</span>
    </div>
  );
}
