"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLang } from "../Providers";
import type { Step } from "@/lib/stories";
import type { Shot } from "@/lib/shots";
import Img from "@/components/Img";

gsap.registerPlugin(ScrollTrigger);

function Screen({ shot, alt, play }: { shot: Shot; alt: string; play: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = video.current; if (!v) return; if (play) { v.currentTime = 0; v.play().catch(() => {}); } else v.pause(); }, [play]);
  if (!shot.src) return null;
  return shot.video ? <video ref={video} src={shot.src} muted loop playsInline preload="metadata" aria-label={alt} /> : <Img src={shot.src} alt={alt} />;
}

/* El texto avanza y la pantalla queda fija: cambia con un círculo que se abre y se acerca al detalle */
export default function Tour({ title, name, steps, shots }: { title: string; name: string; steps: Step[]; shots: Shot[] }) {
  const { lang } = useLang();
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null);
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const scroller = root.current!.closest<HTMLElement>(".pv")!;
    const ctx = gsap.context((self) => {
      const q = self.selector!, layers = q(".layer") as HTMLElement[];
      (q(".tourStep") as HTMLElement[]).forEach((el, i) => {
        const z = steps[i].zoom;
        ScrollTrigger.create({ trigger: el, scroller, start: "top center", end: "bottom center", onToggle: (s) => { if (s.isActive) setActive(i); } });
        if (!still()) gsap.fromTo(layers[i].firstElementChild, { scale: 1 }, { scale: z.scale, transformOrigin: `${z.x}% ${z.y}%`, ease: "power1.inOut", scrollTrigger: { trigger: el, scroller, start: "top 20%", end: "center 30%", scrub: 0.6 } });
      });
    }, root.current!);
    return () => ctx.revert();
  }, [steps]);

  const z = useRef(1);
  useEffect(() => {
    const el = root.current!.querySelectorAll<HTMLElement>(".layer")[active];
    el.style.zIndex = String(++z.current);
    if (still()) { gsap.set(el, { clipPath: "none", autoAlpha: 1 }); return; }
    gsap.fromTo(el, { autoAlpha: 1, clipPath: "circle(0% at 50% 100%)", scale: 1.08 }, { clipPath: "circle(125% at 50% 100%)", scale: 1, duration: 0.9, ease: "power3.inOut", overwrite: true });
  }, [active]);

  return (
    <section className="cBlock tour1" ref={root}>
      <h2>{title}</h2>
      <div className="tourGrid1">
        <ol>
          {steps.map((s, i) => (
            <li key={s.id} className={`tourStep ${active === i ? "on" : ""}`}>
              <span className="num">{String(i + 1).padStart(2, "0")}</span><h3>{s.title[lang]}</h3>{s.text && <p>{s.text[lang]}</p>}
              <div className="inline"><Screen shot={shots[i]} alt={`${name}: ${s.title[lang]}`} play={active === i} /></div>
            </li>
          ))}
        </ol>
        <div className="pin">
          <div className="stage">{steps.map((s, i) => <div className="layer" key={s.id}><div><Screen shot={shots[i]} alt={`${name}: ${s.title[lang]}`} play={active === i} /></div></div>)}</div>
          <div className="dots1" aria-hidden>{steps.map((s, i) => <i key={s.id} className={active === i ? "on" : ""} />)}</div>
        </div>
      </div>
    </section>
  );
}
