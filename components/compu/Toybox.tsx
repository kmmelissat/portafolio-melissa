"use client";
/* La caja de herramientas: cada ícono cae con física (matter-js); se arrastra, se lanza y al tocarlo dice dónde se usó */
import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import { useLang } from "../Providers";
import { ui, toolbox, projects } from "@/lib/content";
import Img from "@/components/Img";

const all = toolbox.flatMap((g) => g.items);
/* proyectos cuyo stack incluye la herramienta (admite versiones, "React 19", y alias, "GCP") */
const usedIn = (names: string[]) => projects.filter((p) => p.stack.some((s) => names.some((n) => s === n || s.replace(/ \d+$/, "") === n)));

export default function Toybox({ go }: { go: (id: string) => void }) {
  const { lang } = useLang();
  const box = useRef<HTMLDivElement>(null), bodies = useRef<Matter.Body[]>([]);
  const drag = useRef<{ i: number; x: number; y: number; sx: number; sy: number; vx: number; vy: number; moved: boolean } | null>(null);
  const skip = useRef(false);
  const [tool, setTool] = useState<string | null>(null);
  const picked = all.find((x) => x.name === tool);
  const where = picked ? usedIn([picked.name, ...(picked.alias ?? [])]) : [];

  useEffect(() => {
    const el = box.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("still"); return; }
    const { Engine, Bodies, Body, Composite } = Matter;
    const engine = Engine.create();
    const chips = [...el.children] as HTMLElement[];
    let W = el.clientWidth, H = el.clientHeight;
    const size = Math.round(Math.max(54, Math.min(104, Math.sqrt((W * H) / all.length) * 0.55)));
    el.style.setProperty("--s", `${size}px`);
    const wall = (w: number, h: number) => Bodies.rectangle(0, 0, w, h, { isStatic: true });
    const floor = wall(6000, 200), left = wall(200, 8000), right = wall(200, 8000);
    const place = () => { Body.setPosition(floor, { x: W / 2, y: H + 100 }); Body.setPosition(left, { x: -100, y: H - 4000 }); Body.setPosition(right, { x: W + 100, y: H - 4000 }); };
    place();
    bodies.current = all.map((_, i) => Bodies.rectangle(size / 2 + Math.random() * Math.max(1, W - size), -i * size * 0.6, size, size, { chamfer: { radius: size * 0.26 }, restitution: 0.45, friction: 0.25, angle: Math.random() - 0.5 }));
    Composite.add(engine.world, [floor, left, right, ...bodies.current]);
    const watch = new ResizeObserver(() => { W = el.clientWidth; H = el.clientHeight; place(); });
    watch.observe(el);
    let frame = 0, last = performance.now(), owed = 0;
    const loop = (now: number) => {
      owed += Math.min(50, now - last); last = now;
      for (; owed >= 16.6; owed -= 16.6) {
        const d = drag.current;
        if (d?.moved) { const b = bodies.current[d.i]; Body.setVelocity(b, { x: (d.x - b.position.x) * 0.35, y: (d.y - b.position.y) * 0.35 }); }
        Engine.update(engine, 16.6);
      }
      bodies.current.forEach((b, i) => {
        if (b.position.x < -size || b.position.x > W + size || b.position.y > H + size) Body.setPosition(b, { x: W / 2, y: 0 });
        chips[i].style.transform = `translate(${b.position.x - size / 2}px,${b.position.y - size / 2}px) rotate(${b.angle}rad)`;
        chips[i].style.visibility = "visible";
      });
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); Engine.clear(engine); };
  }, []);

  const point = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const shake = () => bodies.current.forEach((b) => Matter.Body.setVelocity(b, { x: (Math.random() - 0.5) * 22, y: -12 - Math.random() * 16 }));

  return (
    <div className="toys">
      <div className="toyTop">
        <p aria-live="polite">{!picked ? ui.pickTool[lang] : <><strong>{picked.name}</strong>{where.length ? <> {ui.usedIn[lang].toLowerCase()} {where.map((p) => <button key={p.slug} onClick={() => go(p.slug)}>{p.name} →</button>)}</> : <> · {ui.inStack[lang]}</>}</>}</p>
        <button className="toyShake" onClick={shake}>{ui.shake[lang]} ✨</button>
      </div>
      <div className="toyBox" ref={box}>
        {all.map((x, i) => (
          <button key={x.name} aria-pressed={tool === x.name} style={{ background: x.bg, color: x.ink ?? "#fff" }}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const p = point(e); drag.current = { i, ...p, sx: p.x, sy: p.y, vx: 0, vy: 0, moved: false }; skip.current = false; }}
            onPointerMove={(e) => { const d = drag.current; if (!d) return; Object.assign(d, point(e)); if (Math.hypot(d.x - d.sx, d.y - d.sy) > 6) d.moved = skip.current = true; }}
            onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
            onClick={() => { if (!skip.current) setTool(x.name); skip.current = false; }}>
            {x.logo ? <Img src={`/compu/tools/${x.logo}.svg`} alt="" draggable={false} /> : <i aria-hidden>{x.mark}</i>}
            <span>{x.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
