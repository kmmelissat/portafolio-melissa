/* Física de las piezas: inercia, rebote, empujones y el titular como zona prohibida.
   Las posiciones son el centro de cada pieza, en px dentro del hero. */
export type Box = { l: number; t: number; r: number; b: number };
export type Body = { x: number; y: number; vx: number; vy: number; angle: number; tilt: number; held: boolean };
export type World = { w: number; h: number; size: number; blocks: Box[] };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* Saca la pieza de un bloque por el lado más corto que todavía queda dentro del hero */
function eject(p: Body, world: World, o: Box, k: number) {
  const h = world.size / 2;
  if (p.x + h <= o.l || p.x - h >= o.r || p.y + h <= o.t || p.y - h >= o.b) return false;
  const exits = [
    { x: o.l - h, y: p.y }, { x: o.r + h, y: p.y }, { x: p.x, y: o.t - h }, { x: p.x, y: o.b + h },
  ].filter((e) => e.x >= h - 1 && e.x <= world.w - h + 1 && e.y >= h - 1 && e.y <= world.h - h + 1)
    .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
  const e = exits[0];
  if (!e) return false;
  const dx = e.x - p.x, dy = e.y - p.y;
  p.x += dx * k; p.y += dy * k;
  if (dx && p.vx * dx < 0) p.vx *= -0.55;
  if (dy && p.vy * dy < 0) p.vy *= -0.55;
  return Math.abs(dx) + Math.abs(dy) > 0.5;
}

/* Avanza un cuadro. Devuelve true mientras algo siga moviéndose. */
export function step(list: Body[], world: World, dt: number) {
  const h = world.size / 2;
  let busy = false;
  for (const p of list) {
    if (!p.held) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      const drag = Math.exp(-2.6 * dt); p.vx *= drag; p.vy *= drag;
      if (Math.hypot(p.vx, p.vy) < 6) p.vx = p.vy = 0;
    }
  }
  // empujones entre piezas (la que está agarrada no se mueve)
  const gap = world.size * 0.96;
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j], dx = b.x - a.x, dy = b.y - a.y, ox = gap - Math.abs(dx), oy = gap - Math.abs(dy);
    if (ox <= 0.5 || oy <= 0.5) continue;
    const axis = ox < oy ? "x" : "y", v = axis === "x" ? "vx" : "vy";
    const push = (axis === "x" ? ox * Math.sign(dx || 1) : oy * Math.sign(dy || 1)) * 0.5;
    const wa = a.held ? 0 : b.held ? 1 : 0.5, wb = 1 - wa;
    a[axis] -= push * wa; b[axis] += push * wb;
    const va = a[v], vb = b[v];
    if (!a.held) a[v] = vb * 0.85 - push * wa * 2;
    if (!b.held) b[v] = va * 0.85 + push * wb * 2;
    busy = true;
  }
  for (const p of list) {
    if (!p.held) for (const o of world.blocks) busy = eject(p, world, o, 1 - Math.exp(-14 * dt)) || busy;
    if (p.x < h || p.x > world.w - h) { p.x = clamp(p.x, h, world.w - h); p.vx *= -0.7; }
    if (p.y < h || p.y > world.h - h) { p.y = clamp(p.y, h, world.h - h); p.vy *= -0.7; }
    const want = clamp(p.vx * 0.012, -16, 16);
    p.tilt += (want - p.tilt) * (1 - Math.exp(-10 * dt));
    if (p.held) { const f = Math.exp(-9 * dt); p.vx *= f; p.vy *= f; }
    busy ||= p.held || !!p.vx || !!p.vy || Math.abs(p.tilt - want) > 0.05;
  }
  return busy;
}
