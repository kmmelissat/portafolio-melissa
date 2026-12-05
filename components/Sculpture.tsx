"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSite } from "@/components/Shell";
import Hero from "@/components/Hero";
import { useDevice } from "@/hooks/useDevice";
import { ScrollTrigger, useGSAP, gsap } from "@/lib/gsap";
import { process } from "@/lib/content";
import type { Story } from "@/components/three/ParticleScene";

const ParticleScene = dynamic(() => import("@/components/three/ParticleScene"), { ssr: false });
let introPlayed = false;

/* Hero + proceso: un solo canvas fijo cuyas partículas cambian de forma con el scroll */
export default function Sculpture() {
  const { lang } = useSite();
  const { reduced, quality } = useDevice();
  const root = useRef<HTMLDivElement>(null);
  const story = useRef<Story>({ shape: 0, introDone: introPlayed });
  const [visible, setVisible] = useState(true);
  const [wait, setWait] = useState(() => !introPlayed);
  const reveal = useCallback(() => setWait(false), []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(root.current!);
    // si el 3D tarda o falla, el texto aparece igual
    const done = setTimeout(() => { introPlayed = true; setWait(false); }, 6000);
    return () => { io.disconnect(); clearTimeout(done); };
  }, []);

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: root.current, start: "top top", end: "bottom bottom",
      onUpdate: (self) => {
        // paneles: 0 hero, 1 entender (escultura), 2 </>, 3 gráfica, 4 globo
        const x = Math.max(0, self.progress * process.length - 1), i = Math.floor(x);
        story.current.shape = i + gsap.utils.clamp(0, 1, (x - i - 0.1) / 0.75);
      },
    });
  }, { scope: root });

  return (
    <div className={`story ${wait ? "wait" : ""}`} ref={root}>
      <div className="stage3d" aria-hidden>
        {(reduced || quality !== "off") && <ParticleScene onReveal={reveal} story={story} reduced={reduced} visible={visible} count={quality === "high" ? 36000 : 20000} />}
      </div>
      <Hero />
      <ol>
        {process.map((s, i) => <li className="step" key={s.es}><span>0{i + 1}</span><h2>{s[lang]}</h2></li>)}
      </ol>
    </div>
  );
}
