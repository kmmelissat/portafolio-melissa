"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "./Providers";
import { sizeCanvas, stage, stillMotion, watch } from "@/lib/fx/stage";
import { gsap, ScrollTrigger } from "@/lib/fx/scroll";
import { ui } from "@/lib/content";

const NAME = "Melissa Torres";

/* Tu nombre bajo el agua: se toca y responde con ondas */
export default function Footer() {
  const { lang } = useLang();
  const pathname = usePathname();
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    const gl = stillMotion() ? null : stage();
    if (!gl) { setPlain(true); return; }
    const el = host.current!, c = canvas.current!;
    const drops = Array.from({ length: 12 }, () => [0, 0, -1]);
    let tex: ReturnType<typeof gl.texture> | null = null, width = 0, next = 0, lastMove = 0;
    const paint = () => {
      const art = document.createElement("canvas"); art.width = c.width; art.height = c.height;
      const g = art.getContext("2d")!, family = getComputedStyle(el).fontFamily;
      g.font = `300 100px ${family}`;
      g.font = `300 ${(100 * art.width * 0.92) / g.measureText(NAME).width}px ${family}`;
      g.fillStyle = "#f3f3f1"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(NAME, art.width / 2, art.height / 2);
      if (tex) gl.free(tex);
      tex = gl.texture(art); width = c.width;
    };
    const view = watch(el, (dt) => {
      sizeCanvas(c);
      if (!c.width) return false;
      if (c.width !== width) paint();
      let alive = false;
      for (const d of drops) if (d[2] >= 0) { d[2] += dt; if (d[2] > 3) d[2] = -1; else alive = true; }
      gl.draw(c, "water", { tA: tex, uAspect: c.width / c.height, uDrops: drops });
      return alive;
    });
    const add = (x: number, y: number, age = 0) => { drops[next] = [x, y, age]; next = (next + 1) % drops.length; view.kick(); };
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height] as const; };
    const down = (e: PointerEvent) => add(...at(e));
    const move = (e: PointerEvent) => { if (e.timeStamp - lastMove < 140) return; lastMove = e.timeStamp; add(...at(e), 0.45); };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
    document.fonts.ready.then(() => { width = 0; view.kick(); });
    const trigger = ScrollTrigger.create({ trigger: el, start: "top 80%", onEnter: () => add(0.5, 0.5) });
    const rise = gsap.fromTo(c, { yPercent: 18, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 65%", scrub: true } });
    return () => { view.destroy(); trigger.kill(); rise.scrollTrigger?.kill(); rise.kill(); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); if (tex) gl.free(tex); };
  }, []);

  // cada página tiene otra altura: se recalculan las posiciones del scroll
  useEffect(() => { const t = setTimeout(() => ScrollTrigger.refresh(), 300); return () => clearTimeout(t); }, [pathname]);

  return (
    <footer className="foot">
      <div className="footTop">
        <p>{ui.contactText[lang]}</p>
        {pathname !== "/contacto" && <Link className="pill" href="/contacto">{ui.contact[lang]} <span aria-hidden>→</span></Link>}
      </div>
      <div ref={host} className={`water ${plain ? "plain" : ""}`}>
        {plain ? <p aria-hidden>{NAME}</p> : <canvas ref={canvas} role="img" aria-label={NAME} />}
      </div>
      {!plain && <p className="muted hint">{ui.footerHint[lang]}</p>}
    </footer>
  );
}
