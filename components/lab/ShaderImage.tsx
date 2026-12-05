"use client";
import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { Renderer, Program, Mesh, Triangle, Texture } from "ogl";
import { vertex } from "./shaders";

export type Handle = { replay: () => void; swap: () => void };
type Source = HTMLImageElement | HTMLCanvasElement;
type Props = { fragment: string; load: () => Promise<[Source, Source]>; ratio: number; label: string };

/* Un plano a pantalla completa; el bucle solo corre mientras hay algo que mover y está a la vista */
const ShaderImage = forwardRef<Handle, Props>(function ShaderImage({ fragment, load, ratio, label }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Handle>({ replay: () => {}, swap: () => {} });
  useImperativeHandle(ref, () => ({ replay: () => api.current.replay(), swap: () => api.current.swap() }), []);

  useEffect(() => {
    const el = host.current!;
    let dead = false, cleanup = () => {};
    load().then(([a, b]) => {
      if (dead) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new Renderer({ dpr: Math.min(devicePixelRatio, 2), alpha: false });
      const gl = renderer.gl;
      el.appendChild(gl.canvas);
      const tex = (image: Source) => new Texture(gl, { image: image as HTMLImageElement, generateMipmaps: false });
      let ta = tex(a), tb = tex(b);
      const u = {
        tA: { value: ta }, tB: { value: tb }, uReveal: { value: still ? 1 : 0 }, uMix: { value: 0 }, uHover: { value: 0 }, uTime: { value: 0 },
        uAspect: { value: ratio }, uMouse: { value: [0.5, 0.5] }, uOrigin: { value: [0.5, 0.5] }, uTexel: { value: [1 / a.width, 1 / a.height] },
      };
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program: new Program(gl, { vertex, fragment, uniforms: u }) });
      let raf = 0, last = 0, visible = false, seen = false, mixing = false, hover = 0, target = [0.5, 0.5];
      const frame = (now: number) => {
        raf = 0;
        const dt = Math.min((now - (last || now)) / 1000, 0.05); last = now;
        u.uTime.value += dt;
        if (u.uReveal.value < 1) u.uReveal.value = Math.min(1, u.uReveal.value + dt / 1.8);
        if (mixing) {
          u.uMix.value = Math.min(1, u.uMix.value + dt / 1.1);
          if (u.uMix.value === 1) { [ta, tb] = [tb, ta]; u.tA.value = ta; u.tB.value = tb; u.uMix.value = 0; mixing = false; }
        }
        const k = 1 - Math.exp(-9 * dt);
        u.uHover.value += (hover - u.uHover.value) * k;
        u.uMouse.value = [u.uMouse.value[0] + (target[0] - u.uMouse.value[0]) * k, u.uMouse.value[1] + (target[1] - u.uMouse.value[1]) * k];
        renderer.render({ scene: mesh });
        const busy = u.uReveal.value < 1 || mixing || hover > 0 || u.uHover.value > 0.003;
        if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
      };
      const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
      const size = () => { renderer.setSize(el.clientWidth, el.clientWidth / ratio); renderer.render({ scene: mesh }); kick(); };
      const ro = new ResizeObserver(size); ro.observe(el);
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) { seen = true; kick(); } else { cancelAnimationFrame(raf); raf = 0; last = 0; }
        el.dataset.visible = String(visible && seen);
      }, { threshold: 0.2 });
      io.observe(el);
      const move = (e: PointerEvent) => { if (still) return; const r = el.getBoundingClientRect(); target = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; hover = 1; kick(); };
      const leave = () => { hover = 0; kick(); };
      el.addEventListener("pointermove", move); el.addEventListener("pointerdown", move); el.addEventListener("pointerleave", leave); el.addEventListener("pointercancel", leave);
      document.addEventListener("visibilitychange", kick);
      api.current = {
        replay: () => { if (still) return; u.uOrigin.value = [0.5, 0.5]; u.uReveal.value = 0; kick(); },
        swap: () => {
          if (mixing) return;
          if (still) { [ta, tb] = [tb, ta]; u.tA.value = ta; u.tB.value = tb; renderer.render({ scene: mesh }); return; }
          u.uOrigin.value = [0.5, 0]; u.uReveal.value = 1; mixing = true; kick();
        },
      };
      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", kick);
        el.removeEventListener("pointermove", move); el.removeEventListener("pointerdown", move); el.removeEventListener("pointerleave", leave); el.removeEventListener("pointercancel", leave);
        gl.getExtension("WEBGL_lose_context")?.loseContext(); gl.canvas.remove();
      };
    }).catch((e) => console.error(e));
    return () => { dead = true; cleanup(); };
  }, [fragment, load, ratio]);

  return <div ref={host} className="shader" style={{ aspectRatio: ratio }} role="img" aria-label={label} />;
});
export default ShaderImage;
