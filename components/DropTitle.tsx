"use client";
import { useEffect, useRef, useState } from "react";
import { maxDpr, stage, stillMotion, watch } from "@/lib/fx/stage";

const PAD = 40;
let played = false;

/* Dibuja el titular real, letra por letra en su posición, para que la gota lo revele */
function paint(h1: HTMLElement) {
  const box = h1.getBoundingClientRect(), style = getComputedStyle(h1), dpr = maxDpr();
  const c = document.createElement("canvas");
  c.width = Math.round((box.width + PAD * 2) * dpr); c.height = Math.round((box.height + PAD * 2) * dpr);
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  g.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`; g.fillStyle = "#f3f3f1";
  const node = h1.firstChild as Text, range = document.createRange(), m = g.measureText("Hg");
  for (let i = 0; i < node.length; i++) {
    range.setStart(node, i); range.setEnd(node, i + 1);
    const r = range.getBoundingClientRect();
    g.fillText(node.data[i], r.left - box.left + PAD, r.top - box.top + PAD + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent);
  }
  return c;
}

export default function DropTitle({ text }: { text: string }) {
  const h1 = useRef<HTMLHeadingElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<"wait" | "run" | "done">(played ? "done" : "wait");

  useEffect(() => {
    if (played) return;
    const gl = stillMotion() ? null : stage();
    if (!gl) { played = true; setPhase("done"); return; }
    let dead = false, view: ReturnType<typeof watch> | null = null;
    document.fonts.ready.then(() => {
      if (dead) return;
      const el = h1.current!, c = canvas.current!, art = paint(el), tex = gl.texture(art);
      c.width = art.width; c.height = art.height;
      c.style.width = `${art.width / maxDpr()}px`; c.style.height = `${art.height / maxDpr()}px`;
      setPhase("run");
      let reveal = 0, time = 0;
      view = watch(el, (dt) => {
        if (reveal >= 1) return false;
        time += dt; reveal = Math.min(1, reveal + dt / 1.6);
        gl.draw(c, "drop", { tA: tex, tB: tex, uReveal: reveal, uMix: 0, uHover: 0, uTime: time, uAspect: c.width / c.height, uMouse: [0.5, 0.5], uOrigin: [0.5, 0.5], uFitA: [1, 1], uFitB: [1, 1] });
        if (reveal < 1) return true;
        played = true; setPhase("done"); gl.free(tex); return false;
      });
    });
    return () => { dead = true; view?.destroy(); };
  }, []);

  // si cambia el idioma a mitad de la entrada, se muestra el texto sin repetirla
  const initial = useRef(text);
  useEffect(() => { if (text !== initial.current) { played = true; setPhase("done"); } }, [text]);

  return (
    <div className={`dropTitle ${phase}`}>
      <h1 ref={h1}>{text}</h1>
      {phase !== "done" && <canvas ref={canvas} aria-hidden />}
    </div>
  );
}
