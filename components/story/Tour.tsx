"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "../Providers";
import Media from "../Media";
import DropImage from "../DropImage";
import Pending from "./Pending";
import { gsap, ScrollTrigger } from "@/lib/fx/scroll";
import type { Step } from "@/lib/stories";
import type { Shot } from "@/lib/shots";

const PINNED = "(min-width: 821px) and (prefers-reduced-motion: no-preference)";

/* Recorrido fijado: el texto avanza, la pantalla cambia con la gota y se acerca al detalle.
   En móvil o con movimiento reducido todo queda apilado. */
export default function Tour({ title, name, steps, shots }: { title: string; name: string; steps: Step[]; shots: Shot[] }) {
  const { lang } = useLang();
  const [active, setActive] = useState(0);
  const root = useRef<HTMLElement>(null), zoomer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(PINNED, () => {
      root.current!.querySelectorAll<HTMLElement>(".tourStep").forEach((el, i) => {
        const z = steps[i].zoom;
        const apply = (progress: number) => {
          const node = zoomer.current!;
          const k = shots[i].src ? gsap.utils.clamp(0, 1, (progress - 0.3) / 0.35) : 0;
          node.style.transformOrigin = `${z.x}% ${z.y}%`;
          node.style.transform = `scale(${1 + (z.scale - 1) * k * k * (3 - 2 * k)})`;
        };
        ScrollTrigger.create({ trigger: el, start: "top center", end: "bottom center", onToggle: (s) => { if (s.isActive) { setActive(i); apply(s.progress); } }, onUpdate: (s) => apply(s.progress) });
      });
    });
    return () => mm.revert();
  }, [steps, shots]);

  useEffect(() => { ScrollTrigger.refresh(); }, [lang]);

  const shot = shots[active];
  return (
    <section className="tour" ref={root}>
      <h2 className="sTitle">{title}</h2>
      <div className="tourGrid">
        <ol>
          {steps.map((s, i) => (
            <li key={s.id} className={`tourStep ${active === i ? "on" : ""}`}>
              <span className="num">0{i + 1}</span>
              <h3>{s.title[lang]}</h3>
              {s.text && <p>{s.text[lang]}</p>}
              {s.pending && <Pending>{s.pending}</Pending>}
              <div className="inlineShot"><Media shot={shots[i]} alt={`${name}: ${s.title[lang]}`} /></div>
            </li>
          ))}
        </ol>
        <div className="tourPin">
          <div className="tourStage">
            <div className="zoomer" ref={zoomer} data-zoom="2"><DropImage key={shot.src ? "drop" : shot.id} shot={shot} alt={`${name}: ${steps[active].title[lang]}`} /></div>
          </div>
          <div className="dots" aria-hidden>{steps.map((s, i) => <i key={s.id} className={active === i ? "on" : ""} />)}</div>
        </div>
      </div>
    </section>
  );
}
