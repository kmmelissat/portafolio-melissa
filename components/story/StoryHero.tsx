"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { useLang } from "../Providers";
import DropImage from "../DropImage";
import { gsap } from "@/lib/fx/scroll";
import { ui, type Project } from "@/lib/content";
import type { Story } from "@/lib/stories";
import type { Shot } from "@/lib/shots";

/* Hero con captura en 3D que se endereza con el scroll. "rise": desde abajo. "side": desde un lado. */
export default function StoryHero({ project: p, layout, shot, kicker }: { project: Project; layout: Story["hero"]["layout"]; shot: Shot; kicker?: string }) {
  const { lang } = useLang();
  const root = useRef<HTMLElement>(null), plane = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 821px) and (prefers-reduced-motion: no-preference)", () => {
      const from = layout === "rise" ? { rotationX: 42, scale: 0.86, y: 30 } : { rotationY: -28, rotationX: 8, scale: 0.92 };
      gsap.fromTo(plane.current, from, { rotationX: 0, rotationY: 0, scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "+=65%", scrub: true } });
    });
    return () => mm.revert();
  }, [layout]);
  return (
    <header className={`sHero ${layout}`} ref={root}>
      <div className="sHeroText">
        <Link className="back" href="/proyectos"><span aria-hidden>←</span> {ui.back[lang]}</Link>
        <p className="kicker">{p.name}{kicker ? ` · ${kicker}` : ""}</p>
        <h1>{p.line[lang]}</h1>
        <p className="meta2">{p.role[lang]} · {p.period[lang]}</p>
        <p className="context">{p.context[lang]}</p>
      </div>
      <div className="sPlaneWrap"><div className="sPlane" ref={plane}><DropImage shot={shot} alt={p.name} delay={0.2} /></div></div>
    </header>
  );
}
