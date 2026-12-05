"use client";
import { useEffect, useRef, useState } from "react";
import type { Texture } from "ogl";
import Media from "./Media";
import { sizeCanvas, stage, stillMotion, watch } from "@/lib/fx/stage";
import type { Shot } from "@/lib/shots";

type Slot = { tex: Texture; ratio: number };
type Props = { shot: Shot; alt: string; delay?: number; origin?: number };

/* Captura que aparece como una gota, hace de lente bajo el cursor y cambia con otra gota */
function Canvas({ shot, alt, delay = 0, origin = 0.5 }: Props) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const show = useRef<(src: string, x: number) => void>(() => {});
  const first = useRef({ src: shot.src!, delay });
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    const gl = stillMotion() ? null : stage();
    if (!gl) { setPlain(true); return; }
    const el = host.current!, c = canvas.current!;
    const s = { reveal: -first.current.delay / 1.5, mix: 0, hover: 0, over: 0, time: 0, mouse: [0.5, 0.5], target: [0.5, 0.5], origin: [0.5, 0.5] };
    let a: Slot | null = null, b: Slot | null = null, dead = false, wanted = "";
    const fit = (slot: Slot) => { const box = c.width / c.height; return slot.ratio > box ? [box / slot.ratio, 1] : [1, slot.ratio / box]; };
    const view = watch(el, (dt) => {
      if (!a) return false;
      sizeCanvas(c);
      s.time += dt;
      if (s.reveal < 1) s.reveal = Math.min(1, s.reveal + dt / 1.5);
      if (b) { s.mix = Math.min(1, s.mix + dt / 1.1); if (s.mix === 1) { gl.free(a.tex); a = b; b = null; s.mix = 0; } }
      const k = 1 - Math.exp(-9 * dt);
      s.hover += (s.over - s.hover) * k;
      if (!s.over && s.hover < 0.004) s.hover = 0;
      s.mouse = [s.mouse[0] + (s.target[0] - s.mouse[0]) * k, s.mouse[1] + (s.target[1] - s.mouse[1]) * k];
      gl.draw(c, "drop", { tA: a.tex, tB: (b ?? a).tex, uReveal: Math.max(0, s.reveal), uMix: s.mix, uHover: s.hover, uTime: s.time, uAspect: c.width / c.height, uMouse: s.mouse, uOrigin: s.origin, uFitA: fit(a), uFitB: fit(b ?? a) });
      return s.reveal < 1 || !!b || s.over > 0 || s.hover > 0;
    });
    show.current = (src, x) => {
      if (src === wanted) return;
      wanted = src;
      const img = new Image();
      img.onload = () => {
        if (dead || wanted !== src) return;
        const next = { tex: gl.texture(img), ratio: img.width / img.height };
        if (!a) a = next;
        else { if (b) { gl.free(a.tex); a = b; } b = next; s.mix = 0; s.reveal = 1; s.origin = [x, 0]; }
        view.kick();
      };
      img.onerror = () => setPlain(true);
      img.src = src;
    };
    show.current(first.current.src, 0.5);
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); s.target = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; if (!s.over && !s.hover) s.mouse = [...s.target]; s.over = 1; view.kick(); };
    const leave = () => { s.over = 0; view.kick(); };
    const events = [["pointermove", move], ["pointerdown", move], ["pointerleave", leave], ["pointercancel", leave]] as const;
    events.forEach(([n, f]) => el.addEventListener(n, f as EventListener));
    return () => { dead = true; view.destroy(); events.forEach(([n, f]) => el.removeEventListener(n, f as EventListener)); if (a) gl.free(a.tex); if (b) gl.free(b.tex); };
  }, []);

  useEffect(() => { show.current(shot.src!, origin); }, [shot.src, origin]);

  return (
    <div ref={host} className={`drop ${plain ? "plain" : ""}`}>
      <img className="media" src={shot.src!} alt={alt} />
      {!plain && <canvas ref={canvas} aria-hidden />}
    </div>
  );
}

export default function DropImage(props: Props) {
  // sin imagen o con video no hay textura que revelar
  return props.shot.src && !props.shot.video ? <Canvas {...props} /> : <Media shot={props.shot} alt={props.alt} />;
}
