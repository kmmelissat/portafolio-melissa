/* La intro: un cursor que dibuja las cajas, escribe el titular (con un error) y pinta las piezas */
export type Point = { x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type Stage = {
  cursor: HTMLElement; swatch: HTMLElement; wires: HTMLElement[]; slots: Rect[]; swatchAt: Point;
  type: (text: string) => void; caret: () => Point; paint: (i: number) => void; done: () => void;
};

export function runIntro(s: Stage, title: string, typo: string) {
  let dead = false, raf = 0;
  const timers = new Set<number>();
  const pos: Point = { x: innerWidth * 0.72, y: innerHeight + 40 };
  const place = (p: Point) => { pos.x = p.x; pos.y = p.y; s.cursor.style.transform = `translate(${p.x}px,${p.y}px)`; };
  const wait = (ms: number) => new Promise<void>((ok) => { timers.add(window.setTimeout(ok, ms)); });
  const tween = (ms: number, fn: (k: number) => void) => new Promise<void>((ok) => {
    const t0 = performance.now();
    const f = (now: number) => { if (dead) return; const k = Math.min(1, (now - t0) / ms); fn(k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2); if (k < 1) raf = requestAnimationFrame(f); else ok(); };
    raf = requestAnimationFrame(f);
  });
  /* curva: el punto de control se desvía al azar, como una mano */
  const move = (to: Point, ms: number, each?: (p: Point) => void) => {
    const from = { ...pos }, d = Math.hypot(to.x - from.x, to.y - from.y), bend = (Math.random() - 0.5) * 0.45 * d;
    const c = { x: (from.x + to.x) / 2 - ((to.y - from.y) / (d || 1)) * bend, y: (from.y + to.y) / 2 + ((to.x - from.x) / (d || 1)) * bend };
    return tween(ms, (k) => { const q = 1 - k; const p = { x: q * q * from.x + 2 * q * k * c.x + k * k * to.x, y: q * q * from.y + 2 * q * k * c.y + k * k * to.y }; place(p); each?.(p); });
  };
  const wire = (i: number, w: number, h: number) => { const el = s.wires[i], r = s.slots[i]; Object.assign(el.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${w}px`, height: `${h}px`, opacity: "1" }); };

  async function play() {
    const [a, b, c, d, e] = [0, 1, 2, 3, 4];
    const drawn = [a, c, e], own = [b, d];
    place(pos); s.cursor.style.opacity = "1";
    for (const [n, i] of drawn.entries()) {
      const r = s.slots[i];
      await move({ x: r.x, y: r.y }, n ? 270 : 360); if (dead) return;
      s.cursor.classList.add("down");
      await move({ x: r.x + r.w, y: r.y + r.h }, 330, (p) => wire(i, Math.max(0, p.x - r.x), Math.max(0, p.y - r.y)));
      wire(i, r.w, r.h); s.cursor.classList.remove("down"); if (dead) return;
      if (own[n] !== undefined) wire(own[n], s.slots[own[n]].w, s.slots[own[n]].h);
    }
    // titular
    await move(s.caret(), 300);
    const tail = title.slice(-4), head = title.slice(0, -4);
    let text = "";
    const put = async (next: string, ms: number) => { text = next; s.type(text); await wait(0); const q = s.caret(); place({ x: q.x + 14, y: q.y + 16 }); await wait(ms); };
    for (const ch of head + typo) { await put(text + ch, 14 + Math.random() * 38 + (ch === " " ? 25 : 0)); if (dead) return; }
    await wait(240);
    for (let i = 0; i < 2; i++) await put(text.slice(0, -1), 75);
    for (const ch of tail.slice(1)) await put(text + ch, 55 + Math.random() * 50);
    if (dead) return;
    // color
    s.swatch.classList.add("show");
    await move(s.swatchAt, 360); s.cursor.classList.add("down");
    const target = { x: s.slots[a].x + s.slots[a].w / 2, y: s.slots[a].y + s.slots[a].h / 2 };
    await move(target, 520, (p) => { s.swatch.style.transform = `translate(${p.x - s.swatchAt.x}px,${p.y - s.swatchAt.y}px)`; });
    if (dead) return;
    s.cursor.classList.remove("down"); s.swatch.classList.remove("show");
    for (const i of [a, b, c, e, d]) { s.paint(i); s.wires[i].style.opacity = "0"; await wait(110); if (dead) return; }
    await move({ x: innerWidth + 60, y: pos.y + 120 }, 420);
    if (!dead) s.done();
  }
  play();
  return () => { dead = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
}
