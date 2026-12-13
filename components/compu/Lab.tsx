"use client";
/* Laboratorio: experimentos con vidrio líquido real (snell-glass, refracción por ley de Snell en WebGL2).
   Solo se monta el experimento activo, así no pasamos el límite de contextos WebGL del navegador. */
import { Fragment, useEffect, useRef, useState } from "react";
import { SnellGlass, SnellGlassGroup, type Glass } from "snell-glass/react";
import { useLang } from "../Providers";
import { localize, stripLang } from "@/lib/i18n";
import "./lab.css";
import { track } from "@/lib/track";
import dynamic from "next/dynamic";
import { Press, Origin, Toasts } from "./Detalles";
/* liquid-glass pesa y abre su propio contexto WebGL: solo se descarga al abrir uno de sus experimentos */
const GlassLab = dynamic(() => import("./GlassLab"), { ssr: false });

import { exps, libs, type Exp, type Scene } from "@/lib/lab";

type Lang = "es" | "en";

/* la ruta actual de Fotos, para que el escritorio la respete al volver a esta ventana */
import { labRoute } from "./lab-route";
export { labRoute };

const ui = {
  es: { ior: "Refracción", frost: "Escarcha", disp: "Dispersión", drag: "Arrastrame", lib: "Hecho con snell-glass", prev: "Anterior", next: "Siguiente" },
  en: { ior: "Refraction", frost: "Frost", disp: "Dispersion", drag: "Drag me", lib: "Made with snell-glass", prev: "Previous", next: "Next" },
};

const palette = ["#fb9d9c", "#7b45e6", "#fcefb6", "#0a7cff", "#ff6fb1", "#3ee0b0"];

/* ---------- fondos vivos: canvas 2D, el vidrio los ve automáticamente ---------- */
function Backdrop({ scene, live = true }: { scene: Scene; live?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const still = !live || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const size = () => { const d = scene === "marquee" || scene === "dots" || scene === "bokeh" || scene === "grid" || scene === "press" || scene === "menu" || scene === "stack" ? Math.min(devicePixelRatio, 1.5) : 0.5; cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; };
    const draw = (t: number) => {
      const w = cv.width, h = cv.height, m = Math.max(w, h);
      ctx.filter = "none"; ctx.globalAlpha = 1;
      if (scene === "blobs") {
        ctx.fillStyle = "#14101c"; ctx.fillRect(0, 0, w, h);
        ctx.filter = `blur(${m * 0.05}px)`;
        palette.slice(0, 4).forEach((c, i) => {
          ctx.fillStyle = c; ctx.beginPath();
          ctx.arc(w * (0.5 + 0.4 * Math.sin(t * (0.00018 + i * 0.00004) + i * 1.7)), h * (0.5 + 0.4 * Math.cos(t * (0.00022 - i * 0.00003) + i)), m * (0.22 + i * 0.03), 0, 7); ctx.fill();
        });
        ctx.filter = "none"; ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.lineWidth = Math.max(1, m * 0.002);
        const gap = m * 0.035, off = (t * 0.03) % gap;
        for (let x = -h + off; x < w; x += gap) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke(); }
      } else if (scene === "liquid") {
        /* cintas de seda: bandas con degradado que ondulan */
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0a0f24"); g.addColorStop(1, "#1a0c26");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        const pairs = [["#fb9d9c", "#ff6fb1"], ["#7b45e6", "#0a7cff"], ["#fcefb6", "#fb9d9c"], ["#3ee0b0", "#0a7cff"], ["#ff6fb1", "#7b45e6"]];
        pairs.forEach(([c1, c2], k) => {
          const base = h * (0.18 + k * 0.17), amp = h * 0.07, thick = h * (0.05 + (k % 3) * 0.025), sp = t * 0.0007 * (1 + k * 0.2);
          const lg = ctx.createLinearGradient(0, 0, w, 0); lg.addColorStop(0, c1); lg.addColorStop(1, c2);
          ctx.fillStyle = lg; ctx.globalAlpha = 0.9; ctx.beginPath();
          for (let x = 0; x <= w; x += 6) ctx.lineTo(x, base + Math.sin(x / w * 5 + sp + k) * amp);
          for (let x = w; x >= 0; x -= 6) ctx.lineTo(x, base + thick * (0.6 + 0.4 * Math.sin(x / w * 3 + sp * 1.3)) + Math.sin(x / w * 5 + sp + k + 0.35) * amp);
          ctx.closePath(); ctx.fill();
        });
      } else if (scene === "dots") {
        ctx.fillStyle = "#0e0c14"; ctx.fillRect(0, 0, w, h);
        const gap = m * 0.032;
        for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) {
          const d = Math.hypot(x - w / 2, y - h / 2) / m, s = 0.5 + 0.5 * Math.sin(d * 20 - t * 0.0025);
          ctx.fillStyle = `hsl(${350 - d * 120} 90% ${62 + s * 12}%)`; ctx.globalAlpha = 0.2 + s * 0.8;
          ctx.beginPath(); ctx.arc(x, y, gap * (0.1 + s * 0.24), 0, 7); ctx.fill();
        }
      } else if (scene === "bokeh") {
        /* ciudad de noche desenfocada: luces que respiran detrás de la ventana */
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0b0a1a"); g.addColorStop(1, "#2a1230");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        const cols = ["#fb9d9c", "#fcefb6", "#ffb37a", "#ff6fb1", "#7fb4ff", "#ffe2cf"];
        for (let i = 0; i < 46; i++) {
          const x = ((i * 137.5) % 100) / 100 * w + Math.sin(t * 0.0002 + i) * m * 0.01, y = h * (0.25 + (((i * 61) % 70) / 100)), r = m * (0.012 + ((i * 7) % 5) * 0.009);
          const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, cols[i % 6]); rg.addColorStop(0.7, cols[i % 6]); rg.addColorStop(1, "transparent");
          ctx.globalAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.0012 + i * 2.3)); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (scene === "grid") {
        /* mosaico de colores con regla: ideal para ver cuánto aumenta la lupa */
        const cell = m * 0.06, ox = (t * 0.012) % cell, oy = (t * 0.008) % cell, tones = ["#fb9d9c", "#fcefb6", "#ffe2cf", "#b9a4ff", "#9fd8ff", "#a8f0d4", "#ffc2dd"];
        ctx.fillStyle = "#fffaf9"; ctx.fillRect(0, 0, w, h);
        ctx.font = `600 ${cell * 0.22}px ui-monospace, Menlo, monospace`; ctx.textBaseline = "top";
        for (let j = -1; j * cell < h + cell; j++) for (let i = -1; i * cell < w + cell; i++) {
          const gi = i + Math.floor(t * 0.012 / cell), gj = j + Math.floor(t * 0.008 / cell), x = i * cell - ox, y = j * cell - oy, hsh = Math.abs((gi * 73856093) ^ (gj * 19349663)) % 11;
          if (hsh < 7) { ctx.fillStyle = tones[hsh]; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.roundRect(x + 3, y + 3, cell - 6, cell - 6, cell * 0.22); ctx.fill(); }
          else if (hsh === 8) { ctx.fillStyle = "#1c1c1e"; ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x + cell / 2, y + cell / 2, cell * 0.18, 0, 7); ctx.fill(); }
          ctx.globalAlpha = 0.45; ctx.fillStyle = "#1c1c1e"; ctx.fillText(`${(gi + 26) % 26 >= 0 ? String.fromCharCode(65 + ((gi % 26) + 26) % 26) : ""}${gj}`, x + cell * 0.14, y + cell * 0.12);
        }
        ctx.globalAlpha = 0.15; ctx.strokeStyle = "#1c1c1e"; ctx.lineWidth = 1;
        for (let x = -ox; x < w; x += cell) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
        for (let y = -oy; y < h; y += cell) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
        ctx.globalAlpha = 1;
      } else if (scene === "press" || scene === "menu" || scene === "stack") {
        drawDetail(ctx, scene, t, w, h, m);
      } else if (scene === "sunset") {
        /* cielo, sol con halo, mar con reflejo que titila y algunas estrellas */
        const hz = h * 0.64;
        const sky = ctx.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, "#1d1640"); sky.addColorStop(0.55, "#a2508f"); sky.addColorStop(0.85, "#fb9d9c"); sky.addColorStop(1, "#ffd9b8");
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, hz);
        for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 0.001 + i)); ctx.fillStyle = "#fff"; ctx.fillRect((i * 97) % w, ((i * 53) % (hz * 0.45)), Math.max(1, m * 0.0015), Math.max(1, m * 0.0015)); }
        ctx.globalAlpha = 1;
        const sx = w / 2, sy = hz - m * 0.04, sr = m * 0.085;
        const halo = ctx.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 3.2); halo.addColorStop(0, "rgba(255,236,190,.75)"); halo.addColorStop(1, "rgba(255,180,160,0)");
        ctx.fillStyle = halo; ctx.fillRect(0, 0, w, hz);
        const sun = ctx.createLinearGradient(0, sy - sr, 0, sy + sr); sun.addColorStop(0, "#fff4c9"); sun.addColorStop(1, "#ffb37a");
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, hz); ctx.clip(); ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill(); ctx.restore();
        const sea = ctx.createLinearGradient(0, hz, 0, h); sea.addColorStop(0, "#5b3a78"); sea.addColorStop(1, "#140f2a");
        ctx.fillStyle = sea; ctx.fillRect(0, hz, w, h - hz);
        for (let r = 0; r < 22; r++) {
          const y = hz + (r + 1) * (h - hz) / 24, spread = sr * (0.5 + r * 0.12), wob = Math.sin(t * 0.003 + r * 1.7) * sr * 0.25;
          ctx.globalAlpha = 0.85 - r * 0.03; ctx.fillStyle = r % 3 ? "#ffd9a8" : "#fb9d9c";
          ctx.fillRect(sx - spread / 2 + wob, y, spread * (0.6 + 0.4 * Math.abs(Math.sin(t * 0.002 + r))), Math.max(1, h * 0.006));
        }
        ctx.globalAlpha = 1;
      } else {
        /* marquesina editorial: dos tipografías, dos tintas */
        ctx.fillStyle = "#f6efe7"; ctx.fillRect(0, 0, w, h);
        const fs = h * 0.15, words = ["Light", "Glass", "Snell", "Prism", "Bend", "Refract"];
        ctx.textBaseline = "middle";
        for (let r = 0; r < 7; r++) {
          const serif = r % 2 === 1;
          ctx.font = serif ? `italic 400 ${fs}px Georgia, "Times New Roman", serif` : `800 ${fs}px -apple-system, "Helvetica Neue", sans-serif`;
          const line = Array.from({ length: 8 }, (_, i) => words[(i + r) % words.length]).join(serif ? "  ✳  " : "  ·  ").replace(/^/, "") + (serif ? "  ✳  " : "  ·  ");
          const txt = serif ? line : line.toUpperCase();
          const lw = ctx.measureText(txt).width, dir = r % 2 ? 1 : -1, x = ((t * 0.05 * dir * (1 + r * 0.15)) % lw) - (dir > 0 ? lw : 0);
          ctx.fillStyle = serif ? "#e2706e" : "#1c1c1e";
          const y = fs * 0.55 + r * fs * 1.0;
          ctx.fillText(txt, x, y); ctx.fillText(txt, x + lw, y);
        }
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(() => { size(); if (still) draw(4000); });
    ro.observe(cv); size(); draw(4000);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [scene, live]);
  return <canvas ref={ref} className="lab-bg" aria-hidden />;
}

/* ---------- fondos del álbum "detalles": la interacción en bucle, dibujada en 2D ---------- */
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const card = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, shadow = 0) => {
  ctx.save(); if (shadow) { ctx.shadowColor = "rgba(0,0,0,.18)"; ctx.shadowBlur = shadow; ctx.shadowOffsetY = shadow * 0.35; }
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore();
};
function drawDetail(ctx: CanvasRenderingContext2D, scene: Scene, t: number, w: number, h: number, m: number) {
  /* miniaturas como archivo de diseño: lienzo con puntos, un frame blanco, selección azul y su medida */
  const u = m / 100, blue = "#0d99ff";
  ctx.fillStyle = "#f5f5f5"; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#d4d4d4"; const gap = u * 6; ctx.beginPath();
  for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) { ctx.moveTo(x + u * 0.4, y); ctx.arc(x, y, u * 0.4, 0, 7); }
  ctx.fill();
  const fx = w * 0.16, fy = h * 0.2, fw = w * 0.68, fh = h * 0.64;
  ctx.fillStyle = "#8c8c8c"; ctx.font = `500 ${u * 3.6}px -apple-system, sans-serif`; ctx.textBaseline = "bottom"; ctx.fillText("# Frame", fx, fy - u * 1.5);
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.08)"; ctx.shadowBlur = u * 2; ctx.fillStyle = "#fff"; ctx.fillRect(fx, fy, fw, fh); ctx.restore();
  const select = (x: number, y: number, bw: number, bh: number, label: string) => {
    ctx.strokeStyle = blue; ctx.lineWidth = Math.max(1, u * 0.35); ctx.strokeRect(x, y, bw, bh);
    const hs = u * 1.6; ctx.fillStyle = "#fff";
    [[x, y], [x + bw, y], [x, y + bh], [x + bw, y + bh]].forEach(([a, b]) => { ctx.fillRect(a - hs / 2, b - hs / 2, hs, hs); ctx.strokeRect(a - hs / 2, b - hs / 2, hs, hs); });
    ctx.font = `600 ${u * 3}px -apple-system, sans-serif`; const tw = ctx.measureText(label).width + u * 2.4;
    ctx.fillStyle = blue; ctx.beginPath(); ctx.roundRect(x + bw / 2 - tw / 2, y + bh + u * 2, tw, u * 4.4, u * 0.8); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textBaseline = "middle"; ctx.textAlign = "center"; ctx.fillText(label, x + bw / 2, y + bh + u * 4.2); ctx.textAlign = "left";
  };
  const cx = fx + fw / 2;
  if (scene === "press") {
    /* un botón que se hunde y el rojo que se llena al mantener */
    const p = (t % 2600) / 2600, bw = fw * 0.5, bh = u * 9, by = fy + fh * 0.42;
    const sc = p > 0.1 && p < 0.7 ? 0.97 : 1, fill = p < 0.12 ? 0 : p < 0.7 ? (p - 0.12) / 0.58 : 1 - easeOut((p - 0.72) / 0.06);
    ctx.save(); ctx.translate(cx, by); ctx.scale(sc, sc);
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#f5c2c4"; ctx.lineWidth = u * 0.4; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, u * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw * clamp01(fill), bh, u * 2); ctx.clip(); ctx.fillStyle = "#e5484d"; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.restore();
    ctx.restore();
    select(cx - bw / 2 - u, by - bh / 2 - u, bw + 2 * u, bh + 2 * u, "120 × 40");
  } else if (scene === "menu") {
    /* el menú crece desde la esquina del botón; el pin naranja marca el origen */
    const p = (t % 2600) / 2600, bx = fx + u * 5, by = fy + u * 5, bw = u * 18, bh = u * 7.5;
    const k = p < 0.6 ? easeOut((p - 0.12) / 0.1) : 1 - easeOut((p - 0.6) / 0.06);
    ctx.fillStyle = "#1e1e1e"; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, u * 1.8); ctx.fill();
    const mx = bx, my = by + bh + u * 2.5, mw = u * 34, mh = u * 24;
    if (k > 0.01) {
      ctx.save(); ctx.globalAlpha = k; ctx.translate(mx, my); ctx.scale(0.96 + 0.04 * k, 0.96 + 0.04 * k);
      ctx.shadowColor = "rgba(0,0,0,.18)"; ctx.shadowBlur = u * 3; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(0, 0, mw, mh, u * 2.4); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = "#e6e6e6"; [0.7, 0.5, 0.6].forEach((f, i) => { ctx.beginPath(); ctx.roundRect(u * 3, u * 4 + i * u * 6.5, mw * f, u * 2.4, u * 1.2); ctx.fill(); });
      ctx.restore();
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#f24e1e"; ctx.lineWidth = u * 0.6; ctx.beginPath(); ctx.arc(mx, my, u * 1.4, 0, 7); ctx.fill(); ctx.stroke();
    }
    select(bx - u * 0.6, by - u * 0.6, bw + u * 1.2, bh + u * 1.2, "72 × 32");
  } else {
    /* avisos que llegan y se apilan detrás */
    const e = easeOut(((t % 1500) / 1500) * 2.2), tw = fw * 0.72, th = u * 8, base = fy + fh - u * 6;
    for (let j = 3; j >= 0; j--) {
      const s = j - 1 + e; if (s > 3) continue;
      const y = j === 0 ? base + (1 - e) * u * 14 : base - s * u * 3, sc = 1 - Math.max(0, s) * 0.06;
      ctx.save(); ctx.globalAlpha = j === 0 ? e : clamp01(3 - s); ctx.translate(cx, y); ctx.scale(sc, sc);
      ctx.shadowColor = "rgba(0,0,0,.15)"; ctx.shadowBlur = u * 2; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(-tw / 2, -th, tw, th, u * 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = "#14ae5c"; ctx.beginPath(); ctx.arc(-tw / 2 + u * 4.5, -th / 2, u * 1.6, 0, 7); ctx.fill();
      ctx.fillStyle = "#e6e6e6"; ctx.beginPath(); ctx.roundRect(-tw / 2 + u * 8, -th / 2 - u, tw * 0.45, u * 2, u); ctx.fill();
      ctx.restore();
    }
    select(cx - tw / 2, base - th, tw, th, "240 × 40");
  }
}

/* ---------- motor común: un solo rAF, sin renders de React por cada movimiento ---------- */
const DPR = 1.25; /* el vidrio grande a DPR 2 era lo que trababa todo */
type Ptr = { x: number; y: number; in: boolean; down: boolean };
function useLoop(area: React.RefObject<HTMLElement | null>, tick: (t: number, dt: number, p: Ptr, w: number, h: number) => void, onTap?: (p: Ptr) => void) {
  const fn = useRef(tick); fn.current = tick;
  const tap = useRef(onTap); tap.current = onTap;
  useEffect(() => {
    const el = area.current!, p: Ptr = { x: el.clientWidth / 2, y: el.clientHeight / 2, in: false, down: false };
    let raf = 0, last = performance.now(), box = el.getBoundingClientRect();
    const ro = new ResizeObserver(() => { box = el.getBoundingClientRect(); }); ro.observe(el);
    const at = (e: PointerEvent) => { box = el.getBoundingClientRect(); p.x = e.clientX - box.left; p.y = e.clientY - box.top; p.in = true; };
    const mv = (e: PointerEvent) => at(e), dn = (e: PointerEvent) => { at(e); p.down = true; tap.current?.(p); };
    const up = () => { p.down = false; }, lv = () => { p.in = false; p.down = false; };
    el.addEventListener("pointermove", mv); el.addEventListener("pointerdown", dn); el.addEventListener("pointerup", up); el.addEventListener("pointerleave", lv); el.addEventListener("pointercancel", lv);
    const loop = (t: number) => { const dt = Math.min(2.5, (t - last) / 16.67); last = t; fn.current(t, dt, p, el.clientWidth, el.clientHeight); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener("pointermove", mv); el.removeEventListener("pointerdown", dn); el.removeEventListener("pointerup", up); el.removeEventListener("pointerleave", lv); el.removeEventListener("pointercancel", lv); };
  }, [area]);
}
/* coloca una forma centrada en (x,y) con tamaño w×h, sin tocar React */
const place = (el: HTMLElement | null, x: number, y: number, w: number, h = w) => {
  if (!el) return; el.style.width = `${w}px`; el.style.height = `${h}px`; el.style.transform = `translate3d(${x - w / 2}px,${y - h / 2}px,0)`;
};

/* ---------- 01 · Lente ---------- */
const tints = [["", "—"], ["rgba(251,157,156,.35)", ""], ["rgba(252,239,182,.4)", ""], ["rgba(10,124,255,.3)", ""], ["rgba(123,69,230,.35)", ""], ["rgba(62,224,176,.3)", ""]] as const;
const shapes = [["circle", 999, 190, 190], ["pill", 999, 280, 130], ["squircle", 56, 200, 200], ["card", 28, 260, 170]] as const;
function Lens({ root, lang }: { root: HTMLElement; lang: Lang }) {
  const c = ui[lang], es = lang === "es";
  const [o, setO] = useState({ ior: 1.6, frost: 0, dispersion: 0.28, depth: 80, bezel: 60, shine: 1, saturation: 1.1, lightAngle: -33 });
  const [tint, setTint] = useState(""), [profile, setProfile] = useState<"squircle" | "circle" | "chamfer">("squircle"), [tone, setTone] = useState<"light" | "dark">("light");
  const [shape, setShape] = useState(0), [tab, setTab] = useState(0);
  const set = (k: keyof typeof o) => (n: number) => setO((v) => ({ ...v, [k]: n }));
  const [held, setHeld] = useState(false), [wob, setWob] = useState(0);
  const glass = useRef<Glass | null>(null), el = useRef<HTMLElement | null>(null);
  const st = useRef({ x: 0, y: 0, tx: 0, ty: 0, px: 0, py: 0, ox: 0, oy: 0, drag: false, raf: 0 });
  const step = () => {
    const s = st.current; s.x += (s.tx - s.x) * 0.35; s.y += (s.ty - s.y) * 0.35;
    if (el.current) el.current.style.translate = `${s.x}px ${s.y}px`;
    glass.current?.render();
    s.raf = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > 0.3 || s.drag ? requestAnimationFrame(step) : 0;
  };
  const kick = () => { if (!st.current.raf) st.current.raf = requestAnimationFrame(step); };
  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);
  /* presets: un clic cambia todo */
  const looks: [string, Partial<typeof o>, string, typeof profile][] = [
    [es ? "Agua" : "Water", { ior: 1.33, frost: 0, dispersion: 0.1, depth: 50, bezel: 50, shine: 0.8 }, "rgba(10,124,255,.18)", "circle"],
    [es ? "Diamante" : "Diamond", { ior: 2.4, frost: 0, dispersion: 0.6, depth: 140, bezel: 80, shine: 2 }, "", "chamfer"],
    [es ? "Hielo" : "Ice", { ior: 1.31, frost: 0.55, dispersion: 0.2, depth: 70, bezel: 60, shine: 1.4 }, "rgba(200,230,255,.25)", "squircle"],
    [es ? "Ámbar" : "Amber", { ior: 1.55, frost: 0.15, dispersion: 0.15, depth: 90, bezel: 70, saturation: 1.6 }, "rgba(255,170,60,.4)", "squircle"],
  ];
  const [, rad, w, h] = shapes[shape];
  return <>
    <SnellGlass ref={(g) => { glass.current = g; el.current = g?.element ?? null; }} className={`lab-lens ${held ? "lx-held" : ""}`} key={wob} preset="lens" backdrop={root} {...o} tint={tint || undefined} bezelProfile={profile} tone={tone} radius={Math.min(rad, h / 2)} maxDpr={DPR} aria-label={c.drag}
      style={{ width: w, height: h, borderRadius: Math.min(rad, h / 2), left: `calc(50% - ${w / 2}px)` }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const s = st.current; Object.assign(s, { drag: true, px: e.clientX, py: e.clientY, ox: s.tx, oy: s.ty }); setHeld(true); kick(); }}
      onPointerMove={(e) => { const s = st.current; if (s.drag) { s.tx = s.ox + e.clientX - s.px; s.ty = s.oy + e.clientY - s.py; } }}
      onPointerUp={() => { st.current.drag = false; setHeld(false); }} onPointerCancel={() => { st.current.drag = false; setHeld(false); }}>
      <span>{c.drag}</span>
    </SnellGlass>
    <div className="lab-orbit"><SnellGlass className="lab-moon" preset="lens" backdrop={root} depth={60} bezel={40} maxDpr={1} /></div>
    <SnellGlass className="lab-panel lx-rise lx-lenspanel" preset="panel" backdrop={root} tone="dark" maxDpr={1}>
      <div className="lx-tabs">{[es ? "Luz" : "Light", es ? "Forma" : "Shape", "Looks"].map((x, i) => <button key={x} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>{x}</button>)}</div>
      {tab === 0 && <>
        <Slider label={c.ior} min={1} max={2.4} value={o.ior} set={set("ior")} />
        <Slider label={c.frost} min={0} max={1} value={o.frost} set={set("frost")} />
        <Slider label={c.disp} min={0} max={0.8} value={o.dispersion} set={set("dispersion")} />
        <Slider label={es ? "Brillo" : "Shine"} min={0} max={2.5} value={o.shine} set={set("shine")} />
        <Slider label={es ? "Saturación" : "Saturation"} min={0} max={2} value={o.saturation} set={set("saturation")} />
        <Slider label={es ? "Ángulo de luz" : "Light angle"} min={-180} max={180} value={o.lightAngle} set={set("lightAngle")} />
      </>}
      {tab === 1 && <>
        <div className="lx-seg">{shapes.map(([n], i) => <button key={n} className={shape === i ? "on" : ""} onClick={() => setShape(i)}>{n}</button>)}</div>
        <div className="lx-seg">{(["squircle", "circle", "chamfer"] as const).map((n) => <button key={n} className={profile === n ? "on" : ""} onClick={() => setProfile(n)}>{n}</button>)}</div>
        <Slider label={es ? "Grosor" : "Depth"} min={10} max={160} value={o.depth} set={set("depth")} />
        <Slider label={es ? "Bisel" : "Bezel"} min={6} max={95} value={o.bezel} set={set("bezel")} />
        <div className="lx-seg">{(["light", "dark"] as const).map((n) => <button key={n} className={tone === n ? "on" : ""} onClick={() => setTone(n)}>{n === "light" ? (es ? "Claro" : "Light") : (es ? "Oscuro" : "Dark")}</button>)}</div>
        <div className="lx-swatches">{tints.map(([t]) => <button key={t} aria-label={t || "none"} className={tint === t ? "on" : ""} style={{ background: t || "transparent" }} onClick={() => setTint(t)}>{t ? "" : "∅"}</button>)}</div>
      </>}
      {tab === 2 && <div className="lx-looks">{looks.map(([n, v, t, p]) => <button key={n} onClick={() => { setO((x) => ({ ...x, saturation: 1.1, ...v })); setTint(t); setProfile(p); }}>{n}</button>)}</div>}
      <button className="lab-chip" onClick={() => { Object.assign(st.current, { x: 0, y: 0, tx: 0, ty: 0 }); setO({ ior: 1.6, frost: 0, dispersion: 0.28, depth: 80, bezel: 60, shine: 1, saturation: 1.1, lightAngle: -33 }); setTint(""); setProfile("squircle"); setShape(0); setWob((w) => w + 1); }}>↺</button>
    </SnellGlass>
  </>;
}

function Slider({ label, min, max, value, set }: { label: string; min: number; max: number; value: number; set: (n: number) => void }) {
  return <label><span>{label}<b>{value.toFixed(2)}</b></span>
    <input type="range" min={min} max={max} step={0.01} value={value} onChange={(e) => set(+e.target.value)} style={{ "--p": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} /></label>;
}

/* ---------- 02 · Cometa: una serpiente de mercurio que persigue el puntero; presioná para inflarla, soltá y se desarma ---------- */
function Drops({ root }: { root: HTMLElement }) {
  const N = 16;
  const area = useRef<HTMLDivElement>(null), glass = useRef<Glass | null>(null), els = useRef<(HTMLElement | null)[]>([]);
  const seg = useRef<{ x: number; y: number; vx: number; vy: number; free: number }[] | null>(null), grow = useRef(0);
  useLoop(area, (t, dt, p, w, h) => {
    if (!seg.current) seg.current = Array.from({ length: N }, () => ({ x: w / 2, y: h / 2, vx: 0, vy: 0, free: 0 }));
    const S = seg.current, m = Math.min(w, h);
    /* sin puntero dibuja una flor */
    const a = t * 0.0011, rr = m * 0.3 * Math.cos(a * 2.5);
    const tx = p.in ? p.x : w / 2 + Math.cos(a) * rr, ty = p.in ? p.y : h / 2 + Math.sin(a) * rr;
    grow.current += ((p.down ? 1 : 0) - grow.current) * 0.08 * dt;
    S.forEach((s, i) => {
      if (s.free > 0) { /* suelta: vuela, frena y vuelve a la fila */
        s.free -= 0.012 * dt; s.vx *= Math.pow(0.95, dt); s.vy *= Math.pow(0.95, dt);
      } else if (i === 0) {
        s.vx = (s.vx + (tx - s.x) * 0.09 * dt) * Math.pow(0.75, dt); s.vy = (s.vy + (ty - s.y) * 0.09 * dt) * Math.pow(0.75, dt);
      } else {
        const q = S[i - 1], k = 0.32 + grow.current * 0.3;
        s.vx = (s.vx + (q.x - s.x) * k * dt) * Math.pow(0.55, dt); s.vy = (s.vy + (q.y - s.y) * k * dt) * Math.pow(0.55, dt);
      }
      s.x += s.vx * dt; s.y += s.vy * dt;
      const base = 64 * Math.pow(0.86, i) + 8, wave = 1 + Math.sin(t * 0.008 - i * 0.7) * 0.12, big = 1 + grow.current * (i === 0 ? 1.1 : 0.4);
      const st = Math.min(0.5, Math.hypot(s.vx, s.vy) * 0.015), r = base * wave * big;
      place(els.current[i], s.x, s.y, r * (1 + st), r * (1 - st * 0.35));
    });
    glass.current?.render();
  }, () => {});
  useEffect(() => {
    const a = area.current!;
    /* al soltar, la cola explota en gotas que vuelven */
    const up = () => seg.current?.forEach((s, i) => { if (i) { const g = Math.random() * 7; s.vx += Math.cos(g) * (8 + i); s.vy += Math.sin(g) * (8 + i); s.free = 0.5 + Math.random() * 0.5; } });
    a.addEventListener("pointerup", up); return () => a.removeEventListener("pointerup", up);
  }, []);
  return (
    <div className="lab-drops" ref={area}>
      <SnellGlassGroup ref={glass} className="lab-drops-glass" backdrop={root} merge={40} ior={1.55} depth={50} bezel={36} dispersion={0.5} wash={0.08} shine={1.6} maxDpr={DPR}>
        {Array.from({ length: N }, (_, i) => <i key={i} data-glass-shape className="lx-blob" ref={(n) => { els.current[i] = n; }} />)}
      </SnellGlassGroup>
    </div>
  );
}

/* ---------- 03 · Isla ---------- */
const states = ["idle", "music", "timer", "call", "nav", "charge", "face", "record", "airdrop"] as const;
function Island({ root, lang }: { root: HTMLElement; lang: Lang }) {
  const es = lang === "es";
  const [k, setK] = useState(1), [auto, setAuto] = useState(true);
  const [sec, setSec] = useState(0);
  useEffect(() => { if (!auto) return; const a = setInterval(() => setK((x) => (x + 1) % states.length), 3400); return () => clearInterval(a); }, [k, auto]);
  useEffect(() => { const a = setInterval(() => setSec((s) => s + 1), 1000); return () => clearInterval(a); }, []);
  const s = states[k], mm = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  return (
    <div className="lab-island-wrap">
      <SnellGlass as="button" className={`lab-island s-${s}`} preset="nav" tone="dark" backdrop={root} interactive wash={0.7} maxDpr={DPR} onClick={() => setK((x) => (x + 1) % states.length)} aria-label="Island">
        <div className="lx-isl" key={s}>
          {s === "music" && <><i className="lx-art" /><div><b>Glass Hearts</b><small>Snell & the Light</small><i className="lx-prog" /></div><span className="lx-eq">{[0, 1, 2, 3, 4].map((n) => <i key={n} style={{ "--n": n } as React.CSSProperties} />)}</span></>}
          {s === "timer" && <><span className="lx-dot" /><b className="lx-mono">{mm}</b></>}
          {s === "call" && <><i className="lx-avatar">M</i><div><small>{es ? "Llamada entrante" : "Incoming call"}</small><b>Meli</b></div><span className="lx-btns"><i className="lx-no">✕</i><i className="lx-yes">✆</i></span></>}
          {s === "nav" && <><i className="lx-turn">↱</i><div><b>200 m</b><small>{es ? "Gira a la derecha · Av. Luz" : "Turn right · Light Ave"}</small></div><small className="lx-eta">4 min</small></>}
          {s === "charge" && <><small>{es ? "Cargando" : "Charging"}</small><span className="lx-batt"><i /></span><b className="lx-green">82%</b></>}
          {s === "face" && <span className="lx-face"><svg viewBox="0 0 40 40"><path d="M4 12V8a4 4 0 0 1 4-4h4M28 4h4a4 4 0 0 1 4 4v4M36 28v4a4 4 0 0 1-4 4h-4M12 36H8a4 4 0 0 1-4-4v-4" /><path className="lx-check" d="M13 21l5 5 9-11" /></svg></span>}
          {s === "record" && <><span className="lx-rec" /><span className="lx-wave">{Array.from({ length: 14 }, (_, n) => <i key={n} style={{ "--n": n } as React.CSSProperties} />)}</span><b className="lx-mono">{mm}</b></>}
          {s === "airdrop" && <><span className="lx-radar"><i /><i /><i /></span><div><small>AirDrop</small><b>{es ? "Enviando a Meli…" : "Sending to Meli…"}</b></div><span className="lx-ring" /></>}
        </div>
      </SnellGlass>
      <div className="lab-steps">{states.map((x, i) => <button key={x} aria-label={x} className={i === k ? "on" : ""} onClick={() => { setK(i); setAuto(false); }} />)}
        <button className="lx-auto" onClick={() => setAuto((a) => !a)}>{auto ? "❚❚" : "▶"}</button></div>
    </div>
  );
}

/* ---------- 04 · Prismas ---------- */
function Prisms({ root }: { root: HTMLElement }) {
  const items = [["squircle", "Squircle"], ["circle", "Circle"], ["chamfer", "Chamfer"]] as const;
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget, b = el.getBoundingClientRect();
    el.style.setProperty("--rx", `${((e.clientY - b.top) / b.height - 0.5) * -10}deg`); el.style.setProperty("--ry", `${((e.clientX - b.left) / b.width - 0.5) * 10}deg`);
  };
  return (
    <div className="lab-prisms">
      {items.map(([profile, name], i) => (
        <SnellGlass key={profile} className="lx-prism" backdrop={root} bezelProfile={profile} interactive depth={70} bezel={44} dispersion={0.3} wash={0.08}
          style={{ "--i": i } as React.CSSProperties} onPointerMove={tilt} onPointerLeave={(e) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); }}>
          <small>0{i + 1}</small><b>{name}</b>
        </SnellGlass>
      ))}
    </div>
  );
}

/* ---------- 05 · Lupa lanzable: agarrala, tirala y rebota contra los bordes aplastándose ---------- */
function Magnifier({ root }: { root: HTMLElement }) {
  const area = useRef<HTMLDivElement>(null), glass = useRef<Glass | null>(null), el = useRef<HTMLElement | null>(null), lbl = useRef<HTMLElement>(null);
  const s = useRef({ x: -1, y: 0, vx: 7, vy: -4, zoom: 1.9, z: 1.9, grab: false, ox: 0, oy: 0, px: 0, py: 0, sqx: 0, sqy: 0, spin: 0 });
  useEffect(() => {
    const a = area.current!;
    const wh = (e: WheelEvent) => { e.preventDefault(); s.current.zoom = Math.max(1.2, Math.min(2.6, s.current.zoom - e.deltaY * 0.002)); };
    const up = () => { s.current.grab = false; };
    a.addEventListener("wheel", wh, { passive: false }); a.addEventListener("pointerup", up); a.addEventListener("pointerleave", up);
    return () => { a.removeEventListener("wheel", wh); a.removeEventListener("pointerup", up); a.removeEventListener("pointerleave", up); };
  }, []);
  useLoop(area, (t, dt, p, w, h) => {
    const q = s.current, R = 95; if (q.x < 0) { q.x = w / 2; q.y = h / 2; }
    if (q.grab) {
      const nx = p.x - q.ox, ny = p.y - q.oy; q.vx = (nx - q.x) / dt; q.vy = (ny - q.y) / dt; q.x = nx; q.y = ny;
    } else {
      q.vy += 0.18 * dt; /* gravedad suave */
      q.vx *= Math.pow(0.995, dt); q.vy *= Math.pow(0.995, dt); q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.x < R) { q.x = R; q.sqx = Math.min(0.4, Math.abs(q.vx) * 0.03); q.vx = Math.abs(q.vx) * 0.82; }
      if (q.x > w - R) { q.x = w - R; q.sqx = Math.min(0.4, Math.abs(q.vx) * 0.03); q.vx = -Math.abs(q.vx) * 0.82; }
      if (q.y < R) { q.y = R; q.sqy = Math.min(0.4, Math.abs(q.vy) * 0.03); q.vy = Math.abs(q.vy) * 0.82; }
      if (q.y > h - R) { q.y = h - R; q.sqy = Math.min(0.4, Math.abs(q.vy) * 0.03); q.vy = -Math.abs(q.vy) * 0.78; q.vx *= 0.97; }
    }
    q.sqx *= Math.pow(0.82, dt); q.sqy *= Math.pow(0.82, dt);
    const wob = Math.sin(t * 0.03) * (q.sqx + q.sqy) * 0.5;
    q.z += ((q.grab ? q.zoom + 0.4 : q.zoom) - q.z) * 0.15 * dt;
    place(el.current, q.x, q.y, R * 2 * (1 - q.sqx + q.sqy * 0.6 + wob), R * 2 * (1 - q.sqy + q.sqx * 0.6 - wob));
    glass.current?.set({ ior: q.z, depth: 60 + q.z * 30 });
    if (lbl.current) { lbl.current.textContent = `×${q.z.toFixed(1)}`; lbl.current.style.transform = `translate3d(${q.x}px,${q.y + R + 12}px,0)`; }
    glass.current?.render();
  }, (p) => {
    const q = s.current;
    if (Math.hypot(p.x - q.x, p.y - q.y) < 110) Object.assign(q, { grab: true, ox: p.x - q.x, oy: p.y - q.y });
  });
  return (
    <div className="lab-area lx-throw" ref={area}>
      <SnellGlass ref={(g) => { glass.current = g; el.current = g?.element ?? null; }} className="lx-loupe" preset="lens" backdrop={root} ior={1.9} depth={110} bezel={80} dispersion={0.45} shine={1.4} maxDpr={DPR} />
      <b className="lx-zoom" ref={lbl}>×1.9</b>
    </div>
  );
}

/* ---------- 06 · Agujero negro: las burbujas flotan; mantené presionado y todo cae en espiral hacia tu dedo; soltá y explota ---------- */
type Bub = { x: number; y: number; vx: number; vy: number; R: number; ph: number };
function Bubbles({ root }: { root: HTMLElement }) {
  const N = 14;
  const area = useRef<HTMLDivElement>(null), glass = useRef<Glass | null>(null), els = useRef<(HTMLElement | null)[]>([]);
  const B = useRef<Bub[] | null>(null), pull = useRef(0), last = useRef({ x: 0, y: 0 });
  const born = (w: number, h: number, b?: Bub): Bub => { const R = 16 + Math.random() * 40; return Object.assign(b ?? ({} as Bub), { x: Math.random() * w, y: h + R + Math.random() * h * 0.3, vx: 0, vy: -1, R, ph: Math.random() * 7 }); };
  useLoop(area, (t, dt, p, w, h) => {
    if (!B.current) B.current = Array.from({ length: N }, () => { const b = born(w, h); b.y = Math.random() * h; return b; });
    pull.current += ((p.down ? 1 : 0) - pull.current) * 0.1 * dt;
    if (p.in) last.current = { x: p.x, y: p.y };
    const P = pull.current;
    B.current.forEach((b, i) => {
      if (P > 0.05) {
        const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1;
        b.vx += ((dx / d) * 1.4 - (dy / d) * 1.1) * P * dt; b.vy += ((dy / d) * 1.4 + (dx / d) * 1.1) * P * dt; /* atracción + giro */
        b.vx *= Math.pow(0.9, dt); b.vy *= Math.pow(0.9, dt);
      } else {
        b.vy += (-0.8 * (40 / b.R) - b.vy) * 0.02 * dt;
        b.vx += Math.sin(t * 0.0016 + b.ph) * 0.03 * dt; b.vx *= Math.pow(0.97, dt);
        if (p.in) { const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1, reach = b.R + 80; if (d < reach) { const f = (1 - d / reach) * 1.4 * dt; b.vx += (dx / d) * f; b.vy += (dy / d) * f; } }
        if (b.y < -b.R * 2 || b.x < -200 || b.x > w + 200 || b.y > h + 300) born(w, h, b);
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      const sp = Math.min(0.5, Math.hypot(b.vx, b.vy) * 0.03), r = b.R * 2 * (1 - P * 0.35);
      place(els.current[i], b.x, b.y, r * (1 + sp), r * (1 - sp * 0.4));
    });
    glass.current?.set({ dispersion: 0.4 + P * 0.5, ior: 1.35 + P * 0.5 });
    glass.current?.render();
  });
  useEffect(() => {
    const a = area.current!;
    const boom = () => B.current?.forEach((b) => { const dx = b.x - last.current.x, dy = b.y - last.current.y, d = Math.hypot(dx, dy) || 1, f = 14 + Math.random() * 14; b.vx += (dx / d) * f; b.vy += (dy / d) * f; });
    a.addEventListener("pointerup", boom); return () => a.removeEventListener("pointerup", boom);
  }, []);
  return (
    <div className="lab-area lx-hole" ref={area}>
      <SnellGlassGroup ref={glass} className="lab-area lx-bub-glass" backdrop={root} merge={38} ior={1.35} depth={44} bezel={34} dispersion={0.45} wash={0.06} shine={1.5} tint="rgba(255,220,240,.08)" maxDpr={DPR}>
        {Array.from({ length: N }, (_, i) => <i key={i} data-glass-shape className="lx-blob" ref={(n) => { els.current[i] = n; }} />)}
      </SnellGlassGroup>
    </div>
  );
}

/* ---------- 07 · Lluvia en la ventana: la ciudad, el vaho y el rastro del dedo se dibujan en un canvas propio;
   encima, gotas de vidrio real que se juntan y resbalan ---------- */
type Rain = { x: number; y: number; r: number; vy: number; on: boolean };
function Frost({ root, lang }: { root: HTMLElement; lang: Lang }) {
  const N = 24;
  const area = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), drops = useRef<Glass | null>(null), txt = useRef<HTMLSpanElement>(null), els = useRef<(HTMLElement | null)[]>([]);
  const s = useRef({ lx: -1, ly: -1, R: [] as Rain[], mask: null as HTMLCanvasElement | null, sharp: null as HTMLCanvasElement | null, wiped: 0 });
  useLoop(area, (t, dt, p, w, h) => {
    const q = s.current, c = cv.current!, S = 0.5, W = Math.max(1, Math.round(w * S)), H = Math.max(1, Math.round(h * S));
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; q.mask = Object.assign(document.createElement("canvas"), { width: W, height: H }); q.sharp = Object.assign(document.createElement("canvas"), { width: W, height: H }); }
    const ctx = c.getContext("2d")!, mk = q.mask!.getContext("2d")!, sh = q.sharp!.getContext("2d")!, m = Math.max(W, H);
    /* ciudad nítida */
    const g = sh.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0b0a1a"); g.addColorStop(1, "#2a1230");
    sh.globalCompositeOperation = "source-over"; sh.globalAlpha = 1; sh.fillStyle = g; sh.fillRect(0, 0, W, H);
    const cols = ["#fb9d9c", "#fcefb6", "#ffb37a", "#ff6fb1", "#7fb4ff", "#ffe2cf"];
    for (let i = 0; i < 46; i++) {
      const x = ((i * 137.5) % 100) / 100 * W, y = H * (0.25 + ((i * 61) % 70) / 100), r = m * (0.012 + ((i * 7) % 5) * 0.009);
      sh.globalAlpha = 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.0012 + i * 2.3)); sh.fillStyle = cols[i % 6]; sh.beginPath(); sh.arc(x, y, r, 0, 7); sh.fill();
    }
    sh.globalAlpha = 1;
    /* el dedo borra el vaho; el vaho vuelve despacio */
    const rub = p.in && (p.down || (q.lx >= 0 && Math.hypot(p.x - q.lx, p.y - q.ly) > 2));
    mk.globalCompositeOperation = "destination-out"; mk.fillStyle = `rgba(0,0,0,${0.006 * dt})`; mk.fillRect(0, 0, W, H);
    if (rub) { mk.globalCompositeOperation = "source-over"; mk.strokeStyle = "#000"; mk.lineCap = "round"; mk.lineWidth = 46 * S * 2; mk.beginPath(); mk.moveTo((q.lx < 0 ? p.x : q.lx) * S, (q.lx < 0 ? p.y : q.ly) * S); mk.lineTo(p.x * S, p.y * S); mk.stroke(); q.wiped = Math.min(1, q.wiped + 0.02); }
    q.lx = p.in ? p.x : -1; q.ly = p.y;
    /* vaho: la ciudad desenfocada y lechosa */
    ctx.globalCompositeOperation = "source-over"; ctx.filter = `blur(${m * 0.02}px)`; ctx.drawImage(q.sharp!, 0, 0); ctx.filter = "none";
    ctx.fillStyle = "rgba(225,215,235,.32)"; ctx.fillRect(0, 0, W, H);
    /* y donde frotaste, nítida */
    sh.globalCompositeOperation = "destination-in"; sh.drawImage(q.mask!, 0, 0); sh.globalCompositeOperation = "source-over";
    ctx.drawImage(q.sharp!, 0, 0);
    if (txt.current) txt.current.style.opacity = String(1 - q.wiped);
    /* gotas */
    if (!q.R.length) q.R = Array.from({ length: N }, () => ({ x: 0, y: 0, r: 0, vy: 0, on: false }));
    if (Math.random() < 0.15 * dt) { const d = q.R.find((r) => !r.on); if (d) Object.assign(d, { x: w * (0.04 + Math.random() * 0.92), y: h * (0.04 + Math.random() * 0.75), r: 5 + Math.random() * 9, vy: 0, on: true }); }
    q.R.forEach((d, i) => {
      if (!d.on) return;
      if (rub && Math.hypot(d.x - p.x, d.y - p.y) < 40) { d.on = false; return; }
      if (d.r > 11) { d.vy = Math.min(d.vy + 0.04 * dt, 1.5 + d.r * 0.1); d.x += Math.sin(t * 0.01 + i * 3) * 0.25; } else d.vy *= 0.9;
      const before = d.y; d.y += d.vy * dt;
      if (d.vy > 0.6 && d.r > 9 && Math.random() < 0.025 * dt) { const n = q.R.find((r) => !r.on); if (n) { Object.assign(n, { x: d.x, y: before - d.r, r: 3 + Math.random() * 2.5, vy: 0, on: true }); d.r -= 0.5; } }
      for (const o of q.R) if (o !== d && o.on && d.on && Math.hypot(o.x - d.x, o.y - d.y) < (o.r + d.r) * 0.8) { const big = o.r > d.r ? o : d, sm = big === o ? d : o; big.r = Math.min(24, Math.hypot(big.r, sm.r)); sm.on = false; }
      if (d.y > h + 30) d.on = false;
    });
    q.R.forEach((d, i) => { const st = Math.min(0.45, d.vy * 0.08); if (d.on) place(els.current[i], d.x, d.y, d.r * 2 * (1 - st * 0.4), d.r * 2 * (1 + st)); else place(els.current[i], -200, -200, 2); });
    drops.current?.render();
  });
  return (
    <div className="lab-area lx-window" ref={area}>
      <canvas ref={cv} className="lab-area lx-fog" aria-hidden />
      <span className="lx-wipe" ref={txt}>{lang === "es" ? "Frotá el vidrio" : "Rub the glass"}<small>☂</small></span>
      <SnellGlassGroup ref={drops} className="lab-area lx-bub-glass" backdrop={root} merge={8} ior={1.75} depth={22} bezel={14} dispersion={0.35} wash={0} shine={2} maxDpr={DPR}>
        {Array.from({ length: N }, (_, i) => <i key={i} data-glass-shape className="lx-blob" ref={(n) => { els.current[i] = n; }} />)}
      </SnellGlassGroup>
    </div>
  );
}

/* ---------- la app de Fotos ---------- */
const copyPh = {
  es: { photos: "Fotos", library: "Biblioteca", favs: "Favoritos", memories: "Recuerdos", albums: "Álbumes", glass: "Vidrio líquido", today: "Hoy", date: "7 de diciembre de 2026", views: ["Años", "Meses", "Días", "Todo"], back: "Biblioteca", info: "Información", what: "¿Qué estoy viendo?", tour: "Recorrido", tourMemo: "Todo el laboratorio en un minuto", pause: "Pausar", resume: "Seguir", stop: "Salir del recorrido", strip: "Todos los experimentos", prev: "Anterior", next: "Siguiente", fav: "Favorito", empty: "Tocá ♡ en un experimento para guardarlo aquí.", memo: "Vidrio que dobla la luz", play: "Reproducir", camera: "Cámara", made: "Hecho con snell-glass" },
  en: { photos: "Photos", library: "Library", favs: "Favorites", memories: "Memories", albums: "Albums", glass: "Liquid glass", today: "Today", date: "December 7, 2026", views: ["Years", "Months", "Days", "All"], back: "Library", info: "Info", what: "What am I looking at?", tour: "Tour", tourMemo: "The whole lab in a minute", pause: "Pause", resume: "Resume", stop: "Leave the tour", strip: "All experiments", prev: "Previous", next: "Next", fav: "Favorite", empty: "Tap ♡ on an experiment to keep it here.", memo: "Glass that bends light", play: "Play", camera: "Camera", made: "Made with snell-glass" },
};

function Thumb({ e, fav, onOpen, i }: { e: Exp; fav: boolean; onOpen: (el: HTMLElement) => void; i: number }) {
  const { lang } = useLang(), [hover, setHover] = useState(false);
  return (
    <button className="ph-tile" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} style={{ "--i": i } as React.CSSProperties} onClick={(ev) => onOpen(ev.currentTarget)} aria-label={e.title[lang]}>
      <Backdrop scene={e.scene} live={hover} />
      <span className="ph-live">◎ LIVE</span>
      {fav && <span className="ph-heart">♥</span>}
      <span className="ph-cap"><b>{e.tab[lang]}</b><small>{e.title[lang]}</small></span>
    </button>
  );
}

export default function Lab({ lights, initial }: { lights?: React.ReactNode; initial?: string }) {
  const { lang } = useLang(), c = copyPh[lang];
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [k, setK] = useState<number | null>(() => { const i = exps.findIndex((x) => x.id === initial); return i < 0 ? null : i; });
  useEffect(() => { if (k !== null) track("foto", { id: exps[k].id }); }, [k]);
  /* la URL sigue a la foto abierta: /fotos o /fotos/<experimento> */
  useEffect(() => {
    labRoute.path = k === null ? "/fotos" : `/fotos/${exps[k].id}`;
    const url = localize(labRoute.path, lang);
    if (stripLang(location.pathname).startsWith("/fotos") && location.pathname !== url) history.replaceState(null, "", url);
  }, [k, lang]);
  const [side, setSide] = useState<"library" | "favs" | "memories">("library");
  const [cols, setCols] = useState(3); /* "Meses": se ven los dos álbumes sin bajar */
  const [favs, setFavs] = useState<string[]>([]);
  const [info, setInfo] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  /* Recuerdos: un recorrido que pasa solo por todos los experimentos; tocar uno lo pausa para explorarlo */
  const [tour, setTour] = useState(false), [paused, setPaused] = useState(false);
  useEffect(() => { if (k === null) setTour(false); }, [k]);
  const next = () => { if (k === exps.length - 1) { setTour(false); return; } go(1); };
  /* la tira de abajo mantiene centrada la foto abierta */
  useEffect(() => { strip.current?.querySelector<HTMLElement>(".on")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }, [k]);
  const e = k === null ? null : exps[k];
  const go = (d: number) => setK((x) => (x === null ? x : (x + d + exps.length) % exps.length));
  const open = (i: number, el?: HTMLElement) => {
    setK(i);
  };

  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      if (k === null) return;
      if (ev.key === "ArrowRight") go(1); if (ev.key === "ArrowLeft") go(-1); if (ev.key === "Escape") setK(null);
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [k]);

  const shown = side === "favs" ? exps.filter((x) => favs.includes(x.id)) : exps;
  const nav = (id: typeof side, icon: string, label: string) => (
    <button className={side === id && k === null ? "on" : ""} onClick={() => { setSide(id); setK(null); }}><i>{icon}</i>{label}</button>
  );

  return (
    <div className="ph" ref={setRoot}>
      <aside className="ph-side">
        <div className="ph-lights">{lights}</div>
        <p>{c.photos}</p>
        {nav("library", "▦", c.library)}
        {nav("memories", "✦", c.memories)}
        {nav("favs", "♡", c.favs)}
        <p>{c.albums}</p>
        {libs.map((L) => <div key={L.id} className="ph-album">
          <small className="ph-lib">{L.name}</small>
          {exps.map((x, i) => x.lib === L.id && <button key={x.id} className={k === i ? "on" : ""} onClick={() => open(i)}><i className="ph-mini"><Backdrop scene={x.scene} live={false} /></i>{x.tab[lang]}</button>)}
        </div>)}
      </aside>

      <main className="ph-main">
        {e === null ? <>
          <div className="ph-bar">
            <div className="ph-lights only-phone">{lights}</div>
            <div><h1>{side === "favs" ? c.favs : side === "memories" ? c.memories : c.library}</h1><small>{c.date}</small></div>
            <div className="ph-seg" role="tablist">{c.views.map((v, i) => <button key={v} role="tab" aria-selected={cols === 4 - i} onClick={() => setCols(4 - i)}>{v}</button>)}<i style={{ "--s": 4 - cols } as React.CSSProperties} /></div>
          </div>
          <div className="ph-scroll" key={side}>
            {side !== "favs" && <button className={`ph-memory ${side === "library" ? "slim" : ""}`} onClick={(ev) => { setTour(true); setPaused(false); open(0, ev.currentTarget); }}>
              <Backdrop scene="blobs" /><div><small>{c.tour} · {exps.length} {lang === "es" ? "experimentos" : "experiments"}</small><b>{c.tourMemo}</b><span>▶ {c.play}</span></div>
            </button>}
            {shown.length ? <>
              {libs.map((L) => { const list = shown.filter((x) => x.lib === L.id); return list.length > 0 && <section key={L.id} className="ph-group">
                <h2>{L.name}<small>{L.kind[lang]} · {list.length}</small></h2>
                <div className="ph-grid" data-cols={cols} style={{ "--cols": cols } as React.CSSProperties}>
                  {list.map((x, i) => <Thumb key={x.id} e={x} i={i} fav={favs.includes(x.id)} onOpen={(el) => open(exps.indexOf(x), el)} />)}
                </div>
              </section>; })}
            </> : <p className="ph-empty">{c.empty}</p>}
          </div>
        </> : (
          <div className="ph-viewer">
            <div className="ph-bar">
              <div className="ph-lights only-phone">{lights}</div>
              <button className="ph-back" onClick={() => setK(null)}>‹ {c.back}</button>
              <div className="ph-vt"><b>{e.tab[lang]}</b><small>{libs.find((L) => L.id === e.lib)!.name} · {k! + 1} / {exps.length}</small></div>
              <button className={`ph-ico ${favs.includes(e.id) ? "fav" : ""}`} aria-label={c.fav} aria-pressed={favs.includes(e.id)}
                onClick={() => setFavs((f) => (f.includes(e.id) ? f.filter((x) => x !== e.id) : [...f, e.id]))}>{favs.includes(e.id) ? "♥" : "♡"}</button>
              <button className={`ph-ico ${info ? "fav" : ""}`} aria-label={c.info} aria-pressed={info} onClick={() => setInfo((v) => !v)}>ⓘ</button>
            </div>
            <div className={`ph-body ${tour ? "touring" : ""}`}>
            {tour && <div className="ph-tour">
              <ol aria-hidden>{exps.map((x, i) => <li key={x.id} className={i < k! ? "done" : ""}>
                {i === k && <i key={k} className={paused || info ? "hold" : ""} onAnimationEnd={next} />}
              </li>)}</ol>
              <button onClick={() => setPaused((p) => !p)}>{paused ? `▶ ${c.resume}` : `❚❚ ${c.pause}`}</button>
              <button aria-label={c.stop} onClick={() => setTour(false)}>✕</button>
            </div>}
            <div className="lab" key={e.id} onPointerDown={() => tour && setPaused(true)}>
              <Backdrop scene={e.scene} live={e.lib === "snell-glass"} /> {/* en "detalles" y "liquid-glass" un fondo propio lo tapa */}
              <p className="ph-hint" key={lang}><span>{e.text[lang]}</span><button aria-expanded={info} onClick={() => setInfo((v) => !v)}>{c.what}</button></p>
              {root && <div className="lab-stage">
                {e.id === "lente" && <Lens root={root} lang={lang} />}
                {e.id === "gotas" && <Drops root={root} />}
                {e.id === "isla" && <Island root={root} lang={lang} />}
                {e.id === "prismas" && <Prisms root={root} />}
                {e.id === "lupa" && <Magnifier root={root} />}
                {e.id === "burbujas" && <Bubbles root={root} />}
                {e.id === "escarcha" && <Frost root={root} lang={lang} />}
                {e.lib === "liquid-glass" && <GlassLab id={e.id} lang={lang} />}
                {e.id === "presionar" && <Press lang={lang} />}
                {e.id === "origen" && <Origin lang={lang} />}
                {e.id === "avisos" && <Toasts lang={lang} />}
              </div>}
            </div>
              {info && <aside className="ph-info">
                <b>{e.title[lang]}</b><small>{c.date} · 09:41</small>
                <h4 className="ph-what">{c.what}</h4><ul className="ph-look">{e.look.map((x) => <li key={x.es}>{x[lang]}</li>)}</ul>
                <dl><div><dt>{c.camera}</dt><dd>{libs.find((L) => L.id === e.lib)!.camera}</dd></div><div><dt>EXIF</dt><dd>{e.exif[lang]}</dd></div></dl>
                <a href={libs.find((L) => L.id === e.lib)!.url} target="_blank" rel="noreferrer">{lang === "es" ? "Hecho con" : "Made with"} {libs.find((L) => L.id === e.lib)!.name} ↗</a>
              </aside>}
            </div>
            <nav className="ph-strip" aria-label={c.strip}>
              <button className="ph-step" aria-label={c.prev} onClick={() => go(-1)}>‹</button>
              <div className="ph-strip-list" ref={strip}>
                {exps.map((x, i) => <Fragment key={x.id}>
                  {i > 0 && exps[i - 1].lib !== x.lib && <i className="ph-sep" aria-hidden />}
                  <button className={i === k ? "on" : ""} aria-label={x.tab[lang]} aria-current={i === k} onClick={() => setK(i)}>
                    <Backdrop scene={x.scene} live={false} /><span>{x.tab[lang]}</span>
                  </button>
                </Fragment>)}
              </div>
              <button className="ph-step" aria-label={c.next} onClick={() => go(1)}>›</button>
            </nav>
          </div>
        )}
      </main>
    </div>
  );
}
