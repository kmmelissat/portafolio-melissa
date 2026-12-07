"use client";
/* Laboratorio: experimentos con vidrio líquido real (snell-glass, refracción por ley de Snell en WebGL2).
   Solo se monta el experimento activo, así no pasamos el límite de contextos WebGL del navegador. */
import { useEffect, useRef, useState } from "react";
import { SnellGlass, SnellGlassGroup } from "snell-glass/react";
import { useLang } from "../Providers";
import "./lab.css";

import { exps, type Exp, type Scene } from "@/lib/lab";

type Lang = "es" | "en";

/* la ruta actual de Fotos, para que el escritorio la respete al volver a esta ventana */
export const labRoute = { path: "/fotos" };

const ui = {
  es: { ior: "Refracción", frost: "Escarcha", disp: "Dispersión", drag: "Arrastrame", lib: "Hecho con snell-glass", prev: "Anterior", next: "Siguiente" },
  en: { ior: "Refraction", frost: "Frost", disp: "Dispersion", drag: "Drag me", lib: "Made with snell-glass", prev: "Previous", next: "Next" },
};

const palette = ["#fb9d9c", "#7b45e6", "#fcefb6", "#0a7cff", "#ff6fb1", "#3ee0b0"];

/* ---------- fondos vivos: canvas 2D, el vidrio los ve automáticamente ---------- */
function Backdrop({ scene, live = true }: { scene: Scene; live?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const still = !live || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const size = () => { const d = scene === "marquee" || scene === "dots" ? Math.min(devicePixelRatio, 1.5) : 0.5; cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; };
    const draw = (t: number) => {
      const w = cv.width, h = cv.height, m = Math.max(w, h);
      ctx.filter = "none"; ctx.globalAlpha = 1;
      if (scene === "blobs") {
        ctx.fillStyle = "#14101c"; ctx.fillRect(0, 0, w, h);
        ctx.filter = `blur(${m * 0.05}px)`;
        palette.slice(0, 4).forEach((c, i) => {
          ctx.fillStyle = c; ctx.beginPath();
          ctx.arc(w * (0.5 + 0.4 * Math.sin(t * (0.00018 + i * 0.00004) + i * 1.7)), h * (0.5 + 0.4 * Math.cos(t * (0.00022 - i * 0.00003) + i)), m * (0.22 + i * 0.03), 0, 7); ctx.fill();
        });
        ctx.filter = "none"; ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.lineWidth = Math.max(1, m * 0.002);
        const gap = m * 0.035, off = (t * 0.03) % gap;
        for (let x = -h + off; x < w; x += gap) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke(); }
      } else if (scene === "liquid") {
        /* cintas de seda: bandas con degradado que ondulan */
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0a0f24"); g.addColorStop(1, "#1a0c26");
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        const pairs = [["#fb9d9c", "#ff6fb1"], ["#7b45e6", "#0a7cff"], ["#fcefb6", "#fb9d9c"], ["#3ee0b0", "#0a7cff"], ["#ff6fb1", "#7b45e6"]];
        pairs.forEach(([c1, c2], k) => {
          const base = h * (0.18 + k * 0.17), amp = h * 0.07, thick = h * (0.05 + (k % 3) * 0.025), sp = t * 0.0007 * (1 + k * 0.2);
          const lg = ctx.createLinearGradient(0, 0, w, 0); lg.addColorStop(0, c1); lg.addColorStop(1, c2);
          ctx.fillStyle = lg; ctx.globalAlpha = 0.9; ctx.beginPath();
          for (let x = 0; x <= w; x += 6) ctx.lineTo(x, base + Math.sin(x / w * 5 + sp + k) * amp);
          for (let x = w; x >= 0; x -= 6) ctx.lineTo(x, base + thick * (0.6 + 0.4 * Math.sin(x / w * 3 + sp * 1.3)) + Math.sin(x / w * 5 + sp + k + 0.35) * amp);
          ctx.closePath(); ctx.fill();
        });
      } else if (scene === "dots") {
        ctx.fillStyle = "#0e0c14"; ctx.fillRect(0, 0, w, h);
        const gap = m * 0.032;
        for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) {
          const d = Math.hypot(x - w / 2, y - h / 2) / m, s = 0.5 + 0.5 * Math.sin(d * 20 - t * 0.0025);
          ctx.fillStyle = `hsl(${350 - d * 120} 90% ${62 + s * 12}%)`; ctx.globalAlpha = 0.2 + s * 0.8;
          ctx.beginPath(); ctx.arc(x, y, gap * (0.1 + s * 0.24), 0, 7); ctx.fill();
        }
      } else if (scene === "sunset") {
        /* cielo, sol con halo, mar con reflejo que titila y algunas estrellas */
        const hz = h * 0.64;
        const sky = ctx.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, "#1d1640"); sky.addColorStop(0.55, "#a2508f"); sky.addColorStop(0.85, "#fb9d9c"); sky.addColorStop(1, "#ffd9b8");
        ctx.fillStyle = sky; ctx.fillRect(0, 0, w, hz);
        for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 0.001 + i)); ctx.fillStyle = "#fff"; ctx.fillRect((i * 97) % w, ((i * 53) % (hz * 0.45)), Math.max(1, m * 0.0015), Math.max(1, m * 0.0015)); }
        ctx.globalAlpha = 1;
        const sx = w / 2, sy = hz - m * 0.04, sr = m * 0.085;
        const halo = ctx.createRadialGradient(sx, sy, sr * 0.5, sx, sy, sr * 3.2); halo.addColorStop(0, "rgba(255,236,190,.75)"); halo.addColorStop(1, "rgba(255,180,160,0)");
        ctx.fillStyle = halo; ctx.fillRect(0, 0, w, hz);
        const sun = ctx.createLinearGradient(0, sy - sr, 0, sy + sr); sun.addColorStop(0, "#fff4c9"); sun.addColorStop(1, "#ffb37a");
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, hz); ctx.clip(); ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill(); ctx.restore();
        const sea = ctx.createLinearGradient(0, hz, 0, h); sea.addColorStop(0, "#5b3a78"); sea.addColorStop(1, "#140f2a");
        ctx.fillStyle = sea; ctx.fillRect(0, hz, w, h - hz);
        for (let r = 0; r < 22; r++) {
          const y = hz + (r + 1) * (h - hz) / 24, spread = sr * (0.5 + r * 0.12), wob = Math.sin(t * 0.003 + r * 1.7) * sr * 0.25;
          ctx.globalAlpha = 0.85 - r * 0.03; ctx.fillStyle = r % 3 ? "#ffd9a8" : "#fb9d9c";
          ctx.fillRect(sx - spread / 2 + wob, y, spread * (0.6 + 0.4 * Math.abs(Math.sin(t * 0.002 + r))), Math.max(1, h * 0.006));
        }
        ctx.globalAlpha = 1;
      } else {
        /* marquesina editorial: dos tipografías, dos tintas */
        ctx.fillStyle = "#f6efe7"; ctx.fillRect(0, 0, w, h);
        const fs = h * 0.15, words = ["Light", "Glass", "Snell", "Prism", "Bend", "Refract"];
        ctx.textBaseline = "middle";
        for (let r = 0; r < 7; r++) {
          const serif = r % 2 === 1;
          ctx.font = serif ? `italic 400 ${fs}px Georgia, "Times New Roman", serif` : `800 ${fs}px -apple-system, "Helvetica Neue", sans-serif`;
          const line = Array.from({ length: 8 }, (_, i) => words[(i + r) % words.length]).join(serif ? "  ✳  " : "  ·  ").replace(/^/, "") + (serif ? "  ✳  " : "  ·  ");
          const txt = serif ? line : line.toUpperCase();
          const lw = ctx.measureText(txt).width, dir = r % 2 ? 1 : -1, x = ((t * 0.05 * dir * (1 + r * 0.15)) % lw) - (dir > 0 ? lw : 0);
          ctx.fillStyle = serif ? "#e2706e" : "#1c1c1e";
          const y = fs * 0.55 + r * fs * 1.0;
          ctx.fillText(txt, x, y); ctx.fillText(txt, x + lw, y);
        }
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(() => { size(); if (still) draw(4000); });
    ro.observe(cv); size(); draw(4000);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [scene, live]);
  return <canvas ref={ref} className="lab-bg" aria-hidden />;
}

/* ---------- 01 · Lente ---------- */
function Lens({ root, lang }: { root: HTMLElement; lang: Lang }) {
  const c = ui[lang];
  const [ior, setIor] = useState(1.6), [frost, setFrost] = useState(0), [disp, setDisp] = useState(0.28);
  const [pos, setPos] = useState({ x: 0, y: 0 }), [held, setHeld] = useState(false), [wob, setWob] = useState(0);
  const from = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  return <>
    <SnellGlass className={`lab-lens ${held ? "lx-held" : ""}`} key={wob} preset="lens" backdrop={root} ior={ior} frost={frost} dispersion={disp}
      style={{ translate: `${pos.x}px ${pos.y}px` }} aria-label={c.drag}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); from.current = { ...pos, px: e.clientX, py: e.clientY }; setHeld(true); }}
      onPointerMove={(e) => { const f = from.current; if (f) setPos({ x: f.x + e.clientX - f.px, y: f.y + e.clientY - f.py }); }}
      onPointerUp={() => { from.current = null; setHeld(false); }} onPointerCancel={() => { from.current = null; setHeld(false); }}>
      <span>{c.drag}</span>
    </SnellGlass>
    <div className="lab-orbit"><SnellGlass className="lab-moon" preset="lens" backdrop={root} depth={60} bezel={40} /></div>
    <SnellGlass className="lab-panel lx-rise" preset="panel" backdrop={root} tone="dark">
      <Slider label={c.ior} min={1} max={2.4} value={ior} set={setIor} />
      <Slider label={c.frost} min={0} max={1} value={frost} set={setFrost} />
      <Slider label={c.disp} min={0} max={0.6} value={disp} set={setDisp} />
      <button className="lab-chip" onClick={() => { setPos({ x: 0, y: 0 }); setWob((w) => w + 1); }}>↺</button>
    </SnellGlass>
  </>;
}

function Slider({ label, min, max, value, set }: { label: string; min: number; max: number; value: number; set: (n: number) => void }) {
  return <label><span>{label}<b>{value.toFixed(2)}</b></span>
    <input type="range" min={min} max={max} step={0.01} value={value} onChange={(e) => set(+e.target.value)} style={{ "--p": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} /></label>;
}

/* ---------- 02 · Gotas ---------- */
function Drops({ root }: { root: HTMLElement }) {
  const [p, setP] = useState<{ x: number; y: number } | null>(null), [down, setDown] = useState(false);
  return (
    <div className="lab-drops" onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setP({ x: e.clientX - b.left, y: e.clientY - b.top }); }}
      onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)} onPointerLeave={() => { setP(null); setDown(false); }}>
      <SnellGlassGroup className="lab-drops-glass" backdrop={root} merge={46} ior={1.45} depth={46} bezel={34} dispersion={0.22} wash={0.12}>
        {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} data-glass-shape className="lx-drop" style={{ "--i": i } as React.CSSProperties} />)}
        <i data-glass-shape className={`lx-drop lx-leader ${down ? "lx-big" : ""}`} style={p ? { left: p.x, top: p.y } : undefined} />
      </SnellGlassGroup>
    </div>
  );
}

/* ---------- 03 · Isla ---------- */
const states = ["idle", "music", "timer", "call"] as const;
function Island({ root, lang }: { root: HTMLElement; lang: Lang }) {
  const [k, setK] = useState(1);
  const [sec, setSec] = useState(0);
  useEffect(() => { const a = setInterval(() => setK((x) => (x + 1) % states.length), 3200); return () => clearInterval(a); }, [k]);
  useEffect(() => { const a = setInterval(() => setSec((s) => s + 1), 1000); return () => clearInterval(a); }, []);
  const s = states[k], mm = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  return (
    <div className="lab-island-wrap">
      <SnellGlass as="button" className={`lab-island s-${s}`} preset="nav" tone="dark" backdrop={root} interactive wash={0.7} onClick={() => setK((x) => (x + 1) % states.length)} aria-label="Island">
        <div className="lx-isl" key={s}>
          {s === "music" && <><i className="lx-art" /><div><b>Glass Hearts</b><small>Snell & the Light</small></div><span className="lx-eq">{[0, 1, 2, 3, 4].map((n) => <i key={n} style={{ "--n": n } as React.CSSProperties} />)}</span></>}
          {s === "timer" && <><span className="lx-dot" /><b className="lx-mono">{mm}</b></>}
          {s === "call" && <><i className="lx-avatar">M</i><div><small>{lang === "es" ? "Llamada entrante" : "Incoming call"}</small><b>Meli</b></div><span className="lx-btns"><i className="lx-no">✕</i><i className="lx-yes">✆</i></span></>}
        </div>
      </SnellGlass>
      <div className="lab-steps">{states.map((x, i) => <i key={x} className={i === k ? "on" : ""} />)}</div>
    </div>
  );
}

/* ---------- 04 · Prismas ---------- */
function Prisms({ root }: { root: HTMLElement }) {
  const items = [["squircle", "Squircle"], ["circle", "Circle"], ["chamfer", "Chamfer"]] as const;
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget, b = el.getBoundingClientRect();
    el.style.setProperty("--rx", `${((e.clientY - b.top) / b.height - 0.5) * -10}deg`); el.style.setProperty("--ry", `${((e.clientX - b.left) / b.width - 0.5) * 10}deg`);
  };
  return (
    <div className="lab-prisms">
      {items.map(([profile, name], i) => (
        <SnellGlass key={profile} className="lx-prism" backdrop={root} bezelProfile={profile} interactive depth={70} bezel={44} dispersion={0.3} wash={0.08}
          style={{ "--i": i } as React.CSSProperties} onPointerMove={tilt} onPointerLeave={(e) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); }}>
          <small>0{i + 1}</small><b>{name}</b>
        </SnellGlass>
      ))}
    </div>
  );
}

/* ---------- 05 · Lupa ---------- */
function Magnifier({ root }: { root: HTMLElement }) {
  const [p, setP] = useState({ x: 0, y: 0 }), [on, setOn] = useState(false), [down, setDown] = useState(false);
  return (
    <div className="lab-area" onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setP({ x: e.clientX - b.left, y: e.clientY - b.top }); setOn(true); }}
      onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)} onPointerLeave={() => setDown(false)}>
      <SnellGlass className={`lx-loupe ${on ? "" : "lx-idle"} ${down ? "lx-big" : ""}`} preset="lens" backdrop={root} ior={down ? 2.2 : 1.9} depth={110} bezel={90}
        style={on ? { left: p.x, top: p.y } : undefined} />
    </div>
  );
}

/* ---------- 06 · Burbujas ---------- */
function Bubbles({ root }: { root: HTMLElement }) {
  const [n, setN] = useState(9);
  return (
    <div className="lab-area" onClick={() => setN((x) => Math.min(x + 3, 15))}>
      <SnellGlassGroup className="lab-area" backdrop={root} merge={30} ior={1.4} depth={40} bezel={30} dispersion={0.2} wash={0.08}>
        {Array.from({ length: n }, (_, i) => <i key={i} data-glass-shape className="lx-bubble"
          style={{ "--i": i, "--x": `${(i * 37) % 90 + 5}%`, "--s": `${34 + ((i * 29) % 80)}px`, "--d": `${7 + (i % 4) * 1.6}s` } as React.CSSProperties} />)}
      </SnellGlassGroup>
    </div>
  );
}

/* ---------- 07 · Escarcha ---------- */
function Frost({ root, lang }: { root: HTMLElement; lang: Lang }) {
  const [fog, setFog] = useState(true);
  useEffect(() => { const a = setInterval(() => setFog((f) => !f), 2600); return () => clearInterval(a); }, [fog]);
  return (
    <SnellGlass as="button" className="lx-pane" backdrop={root} frost={fog ? 1 : 0} blur={14} wash={0.25} bezel={40} interactive onClick={() => setFog((f) => !f)}>
      <span className={fog ? "" : "lx-gone"}>{lang === "es" ? "Privado" : "Private"}</span>
    </SnellGlass>
  );
}

/* ---------- la app de Fotos ---------- */
const copyPh = {
  es: { photos: "Fotos", library: "Biblioteca", favs: "Favoritos", memories: "Recuerdos", albums: "Álbumes", glass: "Vidrio líquido", today: "Hoy", date: "7 de diciembre de 2026", views: ["Años", "Meses", "Días", "Todo"], back: "Biblioteca", info: "Información", fav: "Favorito", empty: "Tocá ♡ en un experimento para guardarlo aquí.", memo: "Vidrio que dobla la luz", play: "Reproducir", camera: "Cámara", made: "Hecho con snell-glass" },
  en: { photos: "Photos", library: "Library", favs: "Favorites", memories: "Memories", albums: "Albums", glass: "Liquid glass", today: "Today", date: "December 7, 2026", views: ["Years", "Months", "Days", "All"], back: "Library", info: "Info", fav: "Favorite", empty: "Tap ♡ on an experiment to keep it here.", memo: "Glass that bends light", play: "Play", camera: "Camera", made: "Made with snell-glass" },
};

function Thumb({ e, fav, onOpen, i }: { e: Exp; fav: boolean; onOpen: (el: HTMLElement) => void; i: number }) {
  const { lang } = useLang(), [hover, setHover] = useState(false);
  return (
    <button className="ph-tile" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} style={{ "--i": i } as React.CSSProperties} onClick={(ev) => onOpen(ev.currentTarget)} aria-label={e.title[lang]}>
      <Backdrop scene={e.scene} live={hover} />
      <span className="ph-live">◎ LIVE</span>
      {fav && <span className="ph-heart">♥</span>}
      <span className="ph-cap">{e.tab[lang]}</span>
    </button>
  );
}

export default function Lab({ lights, initial }: { lights?: React.ReactNode; initial?: string }) {
  const { lang } = useLang(), c = copyPh[lang];
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [k, setK] = useState<number | null>(() => { const i = exps.findIndex((x) => x.id === initial); return i < 0 ? null : i; });
  /* la URL sigue a la foto abierta: /fotos o /fotos/<experimento> */
  useEffect(() => {
    labRoute.path = k === null ? "/fotos" : `/fotos/${exps[k].id}`;
    if (location.pathname.startsWith("/fotos") && location.pathname !== labRoute.path) history.replaceState(null, "", labRoute.path);
  }, [k]);
  const [side, setSide] = useState<"library" | "favs" | "memories">("library");
  const [cols, setCols] = useState(2);
  const [favs, setFavs] = useState<string[]>([]);
  const [info, setInfo] = useState(false);
  const e = k === null ? null : exps[k];
  const go = (d: number) => setK((x) => (x === null ? x : (x + d + exps.length) % exps.length));
  const open = (i: number, el?: HTMLElement) => {
    setK(i);
  };

  useEffect(() => {
    const key = (ev: KeyboardEvent) => {
      if (k === null) return;
      if (ev.key === "ArrowRight") go(1); if (ev.key === "ArrowLeft") go(-1); if (ev.key === "Escape") setK(null);
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, [k]);

  const shown = side === "favs" ? exps.filter((x) => favs.includes(x.id)) : exps;
  const nav = (id: typeof side, icon: string, label: string) => (
    <button className={side === id && k === null ? "on" : ""} onClick={() => { setSide(id); setK(null); }}><i>{icon}</i>{label}</button>
  );

  return (
    <div className="ph" ref={setRoot}>
      <aside className="ph-side">
        <div className="ph-lights">{lights}</div>
        <p>{c.photos}</p>
        {nav("library", "▦", c.library)}
        {nav("memories", "✦", c.memories)}
        {nav("favs", "♡", c.favs)}
        <p>{c.albums}</p>
        {exps.map((x, i) => <button key={x.id} className={k === i ? "on" : ""} onClick={() => open(i)}><i className="ph-mini"><Backdrop scene={x.scene} live={false} /></i>{x.tab[lang]}</button>)}
      </aside>

      <main className="ph-main">
        {e === null ? <>
          <div className="ph-bar">
            <div className="ph-lights only-phone">{lights}</div>
            <div><h1>{side === "favs" ? c.favs : side === "memories" ? c.memories : c.library}</h1><small>{c.date}</small></div>
            <div className="ph-seg" role="tablist">{c.views.map((v, i) => <button key={v} role="tab" aria-selected={cols === 4 - i} onClick={() => setCols(4 - i)}>{v}</button>)}<i style={{ "--s": 4 - cols } as React.CSSProperties} /></div>
          </div>
          <div className="ph-scroll" key={side}>
            {side === "memories" && <button className="ph-memory" onClick={(ev) => open(0, ev.currentTarget)}>
              <Backdrop scene="blobs" /><div><small>{c.glass} · {exps.length} {lang === "es" ? "experimentos" : "experiments"}</small><b>{c.memo}</b><span>▶ {c.play}</span></div>
            </button>}
            {shown.length ? <>
              <h2>{c.today}<small>{c.glass}</small></h2>
              <div className="ph-grid" style={{ "--cols": cols } as React.CSSProperties}>
                {shown.map((x, i) => <Thumb key={x.id} e={x} i={i} fav={favs.includes(x.id)} onOpen={(el) => open(exps.indexOf(x), el)} />)}
              </div>
            </> : <p className="ph-empty">{c.empty}</p>}
          </div>
        </> : (
          <div className="ph-viewer">
            <div className="ph-bar">
              <div className="ph-lights only-phone">{lights}</div>
              <button className="ph-back" onClick={() => setK(null)}>‹ {c.back}</button>
              <div className="ph-vt"><b>{e.tab[lang]}</b><small>{c.date}</small></div>
              <button className={`ph-ico ${favs.includes(e.id) ? "fav" : ""}`} aria-label={c.fav} aria-pressed={favs.includes(e.id)}
                onClick={() => setFavs((f) => (f.includes(e.id) ? f.filter((x) => x !== e.id) : [...f, e.id]))}>{favs.includes(e.id) ? "♥" : "♡"}</button>
              <button className={`ph-ico ${info ? "fav" : ""}`} aria-label={c.info} aria-pressed={info} onClick={() => setInfo((v) => !v)}>ⓘ</button>
            </div>
            <div className="ph-body">
            <div className="lab" key={e.id}>
              <Backdrop scene={e.scene} />
              <p className="ph-hint" key={lang}>{e.text[lang]}</p>
              {root && <div className="lab-stage">
                {e.id === "lente" && <Lens root={root} lang={lang} />}
                {e.id === "gotas" && <Drops root={root} />}
                {e.id === "isla" && <Island root={root} lang={lang} />}
                {e.id === "prismas" && <Prisms root={root} />}
                {e.id === "lupa" && <Magnifier root={root} />}
                {e.id === "burbujas" && <Bubbles root={root} />}
                {e.id === "escarcha" && <Frost root={root} lang={lang} />}
              </div>}
            </div>
              {info && <aside className="ph-info">
                <b>{e.title[lang]}</b><small>{c.date} · 09:41</small>
                <p className="ph-desc">{e.text[lang]}</p>
                <dl><div><dt>{c.camera}</dt><dd>WebGL2 · snell-glass 0.2.0</dd></div><div><dt>EXIF</dt><dd>{e.exif}</dd></div></dl>
                <a href="https://www.masonwongcs.com/snell-glass" target="_blank" rel="noreferrer">{c.made} ↗</a>
              </aside>}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
