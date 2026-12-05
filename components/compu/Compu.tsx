"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import Desktop from "./Desktop";
import { frame } from "./frame";
import type { Media } from "./Views";
import "./compu.css";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function Compu({ media }: { media: Media }) {
  const [inside, setInside] = useState(false);
  const track = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), progress = useRef(0);

  useEffect(() => {
    const update = () => {
      const el = track.current!, v = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight)));
      progress.current = v;
      stage.current!.style.setProperty("--p", String(v));
      setInside(v > 0.9);
      const el2 = stage.current!, f = frame(el2.clientWidth, el2.clientHeight);
      el2.style.setProperty("--sw", `${f.width}px`); el2.style.setProperty("--sh", `${f.height}px`);
    };
    update();
    addEventListener("scroll", update, { passive: true }); addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, []);

  const go = (end: boolean) => scrollTo({ top: end ? track.current!.offsetHeight - innerHeight : 0, behavior: "smooth" });

  return (
    <main className="compu" ref={track}>
      <div className="cStage" ref={stage}>
        <div className="cScene" aria-hidden><Scene progress={progress} /></div>
        <div className="cIntro" inert={inside}>
          <h1 className="sr">Portafolio de Melissa Torres</h1>
          <button className="glass" onClick={() => go(true)}>Abrir mi compu ↓</button>
        </div>
        <Desktop media={media} on={inside} exit={() => go(false)} />
      </div>
    </main>
  );
}
