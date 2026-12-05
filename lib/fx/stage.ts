import { Renderer, Program, Mesh, Triangle, Texture } from "ogl";
import { vertex, drop, water } from "./shaders";

export type Source = HTMLImageElement | HTMLCanvasElement;
export type Uniforms = Record<string, unknown>;
export const maxDpr = () => Math.min(window.devicePixelRatio || 1, 1.75);

/* Un solo contexto WebGL fuera de pantalla; cada vista copia el resultado a su canvas 2D */
function create() {
  const renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr: 1, width: 2, height: 2 });
  const gl = renderer.gl, surface = gl.canvas as HTMLCanvasElement;
  const geometry = new Triangle(gl);
  const empty = new Texture(gl);
  const build = (fragment: string, uniforms: Uniforms) => {
    const u = Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }]));
    return { u, mesh: new Mesh(gl, { geometry, program: new Program(gl, { vertex, fragment, uniforms: u, depthTest: false }) }) };
  };
  const programs = {
    drop: build(drop, { tA: empty, tB: empty, uReveal: 0, uMix: 0, uHover: 0, uTime: 0, uAspect: 1, uMouse: [0.5, 0.5], uOrigin: [0.5, 0.5], uFitA: [1, 1], uFitB: [1, 1] }),
    water: build(water, { tA: empty, uAspect: 1, uDrops: Array.from({ length: 12 }, () => [0, 0, -1]) }),
  };
  return {
    texture: (image: Source) => new Texture(gl, { image: image as HTMLImageElement, generateMipmaps: false, premultiplyAlpha: true }),
    free: (t: Texture) => gl.deleteTexture(t.texture),
    draw(target: HTMLCanvasElement, name: keyof typeof programs, uniforms: Uniforms) {
      const w = target.width, h = target.height;
      if (!w || !h) return;
      if (surface.width < w) surface.width = w;
      if (surface.height < h) surface.height = h;
      renderer.width = w; renderer.height = h;
      const p = programs[name];
      for (const [k, v] of Object.entries(uniforms)) p.u[k].value = v;
      renderer.render({ scene: p.mesh });
      const ctx = target.getContext("2d")!;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(surface, 0, surface.height - h, w, h, 0, 0, w, h);
    },
  };
}

let shared: ReturnType<typeof create> | null | undefined;
export function stage() {
  if (shared === undefined) { try { shared = create(); } catch { shared = null; } }
  return shared;
}

export const stillMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Un solo bucle: avanza solo las vistas visibles que todavía tienen algo que mover */
type View = { tick: (dt: number) => boolean; visible: boolean; busy: boolean };
const views = new Set<View>();
let raf = 0, last = 0;
function frame(now: number) {
  const dt = Math.min((now - (last || now - 16)) / 1000, 0.05); last = now;
  let again = false;
  views.forEach((v) => { if (v.visible && v.busy) { v.busy = v.tick(dt); again ||= v.busy; } });
  if (again && !document.hidden) raf = requestAnimationFrame(frame); else { raf = 0; last = 0; }
}
const run = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
if (typeof document !== "undefined") document.addEventListener("visibilitychange", run);

export function watch(el: Element, tick: (dt: number) => boolean, onSeen?: () => void) {
  const view: View = { tick, visible: false, busy: true };
  views.add(view);
  const kick = () => { view.busy = true; if (view.visible) run(); };
  const io = new IntersectionObserver(([e]) => { view.visible = e.isIntersecting; if (view.visible) { onSeen?.(); kick(); } }, { threshold: 0.05 });
  const ro = new ResizeObserver(kick);
  io.observe(el); ro.observe(el);
  return { kick, destroy: () => { io.disconnect(); ro.disconnect(); views.delete(view); } };
}

export function sizeCanvas(c: HTMLCanvasElement) {
  // si la vista se amplía con zoom, se pinta con más píxeles (tope: el ancho de las capturas)
  const zoom = Number(c.closest<HTMLElement>("[data-zoom]")?.dataset.zoom ?? 1);
  const k = Math.min(maxDpr() * zoom, Math.max(maxDpr(), 2200 / (c.clientWidth || 1)));
  const w = Math.round(c.clientWidth * k), h = Math.round(c.clientHeight * k);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
}
