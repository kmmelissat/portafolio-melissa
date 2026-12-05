"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import Desktop from "./Desktop";
import { frame } from "./frame";
import type { Media } from "./Views";
import "./compu.css";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function Compu({ media }: { media: Media }) {
  const [inside, setInside] = useState(false), [ready, setReady] = useState(false);
  const tween = useRef(0);
  const track = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), progress = useRef(0);

  useEffect(() => {
    const update = () => {
      const el = track.current!, v = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight)));
      progress.current = v;
      stage.current!.style.setProperty("--p", String(v));
      const el2 = stage.current!, f = frame(el2.clientWidth, el2.clientHeight);
      el2.style.setProperty("--sw", `${f.width}px`); el2.style.setProperty("--sh", `${f.height}px`);
    };
    update();
    addEventListener("scroll", update, { passive: true }); addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, []);

  // scroll propio, con arranque y frenada suaves; cualquier gesto del usuario lo cancela
  const go = (end: boolean) => {
    const from = scrollY, to = end ? track.current!.offsetHeight - innerHeight : 0;
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : end ? 2600 : 1800;
    const events = ["wheel", "touchstart", "keydown"] as const;
    const stop = () => { cancelAnimationFrame(tween.current); events.forEach((e) => removeEventListener(e, stop)); };
    stop();
    if (!time) return scrollTo({ top: to, behavior: "instant" });
    events.forEach((e) => addEventListener(e, stop, { passive: true }));
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / time)), k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      scrollTo({ top: from + (to - from) * k, behavior: "instant" });
      if (t < 1) tween.current = requestAnimationFrame(step); else stop();
    };
    tween.current = requestAnimationFrame(step);
  };

  return (
    <main className="compu" ref={track}>
      <div className="cStage" ref={stage}>
        <div className={`cScene ${ready ? "ready" : ""}`} aria-hidden><Scene progress={progress} onInside={setInside} onReady={() => setReady(true)} /></div>
        <div className="cIntro" inert={inside}>
          <h1 className="sr">Portafolio de Melissa Torres</h1>
          <button className="glass" onClick={() => go(true)}>Abrir mi compu ↓</button>
        </div>
        <Desktop media={media} on={inside} exit={() => go(false)} />
      </div>
    </main>
  );
}
