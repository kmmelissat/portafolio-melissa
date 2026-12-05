"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "../Providers";
import { pieces } from "./pieces";
import { step, type Body, type World } from "./physics";
import { runIntro } from "./intro";
import { heroUi as u } from "@/lib/hero";
import "./hero.css";

const SIZE = 264;
const FREE = "(min-width: 821px)";
let seen = false; // la intro corre una vez por visita

type Phase = "pending" | "intro" | "ready";

export default function HomeHero() {
  const { lang } = useLang();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("pending");
  const [painted, setPainted] = useState<boolean[]>(() => pieces.map(() => false));
  const [typed, setTyped] = useState("");
  const [run, setRun] = useState(0);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLElement>(null), title = useRef<HTMLDivElement>(null), caret = useRef<HTMLSpanElement>(null);
  const cursor = useRef<HTMLDivElement>(null), swatch = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLDivElement | null)[]>([]), wires = useRef<(HTMLDivElement | null)[]>([]);
  const bodies = useRef<Body[]>([]), world = useRef<World>({ w: 0, h: 0, size: SIZE, blocks: [] });
  const loop = useRef({ raf: 0, last: 0, visible: true });
  const stopIntro = useRef<() => void>(() => {});

  const draw = useCallback(() => {
    const k = world.current.size / SIZE;
    bodies.current.forEach((p, i) => { const n = nodes.current[i]; if (n) n.style.transform = `translate3d(${p.x - SIZE / 2}px,${p.y - SIZE / 2}px,0) rotate(${p.angle + p.tilt}deg) scale(${k})`; });
  }, []);

  const wake = useCallback(() => {
    const l = loop.current;
    if (l.raf || !l.visible) return;
    const frame = (now: number) => {
      const dt = Math.min((now - (l.last || now - 16)) / 1000, 1 / 30); l.last = now;
      const busy = step(bodies.current, world.current, dt); draw();
      if (busy && l.visible) l.raf = requestAnimationFrame(frame); else { l.raf = 0; l.last = 0; }
    };
    l.raf = requestAnimationFrame(frame);
  }, [draw]);

  /* mide el hero y pone cada pieza en su lugar */
  const layout = useCallback(() => {
    const el = root.current!;
    if (!matchMedia(FREE).matches) { bodies.current = []; nodes.current.forEach((n) => n && (n.style.transform = "")); return; }
    const w = el.clientWidth, h = el.clientHeight, k = Math.min(1, w / 1240, h / 900), size = SIZE * k;
    el.style.setProperty("--k", String(k));
    const base = el.getBoundingClientRect(), t = title.current!.getBoundingClientRect();
    const blocks = [{ l: t.left - base.left - 8, t: t.top - base.top - 8, r: t.right - base.left + 8, b: t.bottom - base.top + 8 }];
    const dock = document.querySelector(".dock")?.getBoundingClientRect();
    if (dock) blocks.push({ l: dock.left - 4, t: h - (innerHeight - dock.top) - 4, r: dock.right + 4, b: h + 99 });
    // el nombre, el rol y el botón de la intro tampoco se tapan
    el.querySelectorAll(".hhTop span").forEach((n) => { const r = n.getBoundingClientRect(); blocks.push({ l: r.left - base.left - 8, t: 0, r: r.right - base.left + 8, b: r.bottom - base.top + 8 }); });
    world.current = { w, h, size, blocks };
    const low = h - size / 2 - 28;
    const homes = [[w * 0.035 + size / 2, size / 2 + 62], [w / 2, size / 2 + 44], [w * 0.965 - size / 2, size / 2 + 70], [w * 0.075 + size / 2, low], [w * 0.925 - size / 2, low]];
    bodies.current = homes.map(([x, y], i) => ({ x, y, vx: 0, vy: 0, angle: pieces[i].angle, tilt: 0, held: false }));
    draw(); wake();
  }, [draw, wake]);

  useLayoutEffect(() => { layout(); }, [layout, lang]);

  useEffect(() => {
    let timer = 0;
    const resize = () => { clearTimeout(timer); timer = window.setTimeout(() => { finish(); layout(); }, 120); };
    addEventListener("resize", resize);
    document.fonts.ready.then(() => { layout(); });
    const io = new IntersectionObserver(([e]) => { loop.current.visible = e.isIntersecting; if (e.isIntersecting) wake(); });
    io.observe(root.current!);
    return () => { removeEventListener("resize", resize); io.disconnect(); cancelAnimationFrame(loop.current.raf); loop.current.raf = 0; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = useCallback(() => {
    stopIntro.current(); stopIntro.current = () => {};
    seen = true; setPainted(pieces.map(() => true)); setPhase("ready");
  }, []);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(reduced);
    if (reduced || !matchMedia(FREE).matches || (seen && run === 0)) { finish(); return; }
    let dead = false;
    setPhase("intro"); setPainted(pieces.map(() => false)); setTyped("");
    scrollTo(0, 0);
    document.fonts.ready.then(() => {
      if (dead) return;
      layout();
      for (let n = 0; n < 90; n++) step(bodies.current, world.current, 1 / 60);
      draw();
      const base = root.current!.getBoundingClientRect(), { size } = world.current;
      swatch.current!.style.transform = "";
      const sw = swatch.current!.getBoundingClientRect();
      wires.current.forEach((n) => n && Object.assign(n.style, { opacity: "0", width: "0px", height: "0px" }));
      stopIntro.current = runIntro({
        cursor: cursor.current!, swatch: swatch.current!, wires: wires.current as HTMLElement[],
        slots: bodies.current.map((p) => ({ x: p.x - size / 2, y: p.y - size / 2, w: size, h: size })),
        swatchAt: { x: sw.left - base.left + sw.width / 2, y: sw.top - base.top + sw.height / 2 },
        type: setTyped,
        caret: () => { const r = caret.current!.getBoundingClientRect(), o = root.current!.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top }; },
        paint: (i) => setPainted((v) => v.map((x, j) => x || i === j)),
        done: finish,
      }, u.title[lang], u.typo[lang]);
    });
    return () => { dead = true; stopIntro.current(); };
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps

  // cambiar de idioma a media intro la termina
  const first = useRef(lang);
  useEffect(() => { if (lang !== first.current) { first.current = lang; if (phase === "intro") finish(); } }, [lang, phase, finish]);

  /* arrastrar y lanzar; los controles de adentro no arrastran */
  const grab = (i: number) => (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== "ready" || e.button !== 0 || !bodies.current[i] || (e.target as HTMLElement).closest("button,a,input,label,[data-nodrag]")) return;
    e.preventDefault();
    const el = e.currentTarget, p = bodies.current[i], o = root.current!.getBoundingClientRect();
    const dx = p.x - (e.clientX - o.left), dy = p.y - (e.clientY - o.top);
    const trail = [{ x: p.x, y: p.y, t: performance.now() }];
    el.setPointerCapture(e.pointerId); el.classList.add("held"); p.held = true; p.vx = p.vy = 0; wake();
    const move = (ev: PointerEvent) => {
      const r = root.current!.getBoundingClientRect(), now = performance.now();
      p.x = ev.clientX - r.left + dx; p.y = ev.clientY - r.top + dy;
      trail.push({ x: p.x, y: p.y, t: now });
      while (trail.length > 2 && now - trail[0].t > 90) trail.shift();
      const s = Math.max((now - trail[0].t) / 1000, 0.016);
      p.vx = (p.x - trail[0].x) / s; p.vy = (p.y - trail[0].y) / s; wake();
    };
    const up = () => {
      p.held = false; el.classList.remove("held");
      const idle = performance.now() - trail[trail.length - 1].t > 90;
      if (idle || still) p.vx = p.vy = 0; else { const v = Math.hypot(p.vx, p.vy), c = Math.min(1, 3200 / (v || 1)); p.vx *= c; p.vy *= c; }
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); wake();
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  };

  /* la pieza crece desde donde está hasta llenar la pantalla y entra al proyecto */
  const open = (i: number) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || still) return;
    e.preventDefault();
    const href = `/proyectos/${pieces[i].slug}`, r = nodes.current[i]!.getBoundingClientRect();
    const cover = document.createElement("div");
    cover.className = "heroCover"; cover.style.background = pieces[i].bg;
    document.body.appendChild(cover);
    const from = { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: "20px" };
    const full = { left: "0px", top: "0px", width: `${innerWidth}px`, height: `${innerHeight}px`, borderRadius: "0px" };
    cover.animate([from, full], { duration: 620, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" }).finished.then(() => {
      router.push(href);
      const t0 = Date.now();
      const check = () => {
        if (location.pathname !== href && Date.now() - t0 < 8000) return void setTimeout(check, 60);
        setTimeout(() => { scrollTo(0, 0); cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: "forwards" }).finished.then(() => cover.remove()); }, 150);
      };
      check();
    });
  };

  const full = u.title[lang];
  const text = phase === "intro" ? typed : full;
  return (
    <section className={`hh ${phase} ${still ? "still" : ""}`} ref={root}>
      <header className="hhTop"><span>Melissa Torres</span><span>{u.where[lang]}</span></header>
      <div className="hhTitle" ref={title}>
        <h1 aria-label={full}><span aria-hidden>{text}<span className="caret" ref={caret} />{phase === "intro" && <span className="ghost">{full.slice(text.length)}</span>}</span></h1>
        <p className="hhSub">{still ? u.subStill[lang] : <><span className="free">{u.sub[lang]}</span><span className="stacked">{u.subStill[lang]}</span></>}</p>
      </div>
      <div className="hhPieces">
        {pieces.map(({ slug, name, bg, ink, Body: Inner }, i) => (
          <div key={slug} ref={(n) => { nodes.current[i] = n; }} className={`hp hp-${slug} ${painted[i] ? "in" : ""}`} onPointerDown={grab(i)} inert={!painted[i]}>
            <div className="hpCard" style={{ background: bg, color: ink }}>
              <h2>{name}</h2>
              <div className="hpBody"><Inner /></div>
              <a className="hpView" href={`/proyectos/${slug}`} onClick={open(i)}>{u.view[lang]} <span aria-hidden>→</span></a>
            </div>
          </div>
        ))}
      </div>
      <div className="wires" aria-hidden>{pieces.map((p, i) => <div key={p.slug} className="wire" ref={(n) => { wires.current[i] = n; }} />)}</div>
      <div className="swatch" ref={swatch} aria-hidden />
      <div className="ghostCursor" ref={cursor} aria-hidden><svg width="22" height="24" viewBox="0 0 22 24"><path d="M2 2l17 8.5-7.4 2.2L8.4 20z" fill="#ff4f9a" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg><span>Melissa</span></div>
      {phase === "intro" && <button className="hhIntro" onClick={finish}>{u.skip[lang]}</button>}
      {phase === "ready" && !still && <button className="hhIntro" onClick={() => setRun((n) => n + 1)}>{u.replay[lang]}</button>}
    </section>
  );
}
