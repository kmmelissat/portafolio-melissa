import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* Animaciones de una ventana: el scroll que manda es el de la ventana, no el de la página */
export function animateWindow(scroller: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const ctx = gsap.context((self) => {
    const q = self.selector!;
    const on = (trigger: Element, extra: ScrollTrigger.Vars = {}) => ({ trigger, scroller, start: "top 85%", ...extra });
    gsap.from(q(".hero1 > div:first-child > *"), { y: 44, opacity: 0, duration: 0.9, stagger: 0.09, delay: 0.3, ease: "power3.out" });
    const hero = q(".hero1")[0], plane = q(".plane")[0];
    if (hero && plane) {
      gsap.from(plane, { x: 120, opacity: 0, duration: 1.1, delay: 0.35, ease: "power3.out" });
      gsap.fromTo(plane.firstElementChild, { transformPerspective: 1600, rotationY: -24, rotationX: 8, scale: 0.94 }, { rotationY: 0, rotationX: 0, scale: 1.03, ease: "none", scrollTrigger: on(hero, { start: "top top", end: "bottom 35%", scrub: 0.6 }) });
    }
    q(".facts1, .block:not(.tour1), .pia1, .pv article").forEach((box: Element) =>
      gsap.from(box.children, { y: 50, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", scrollTrigger: on(box) }));
    q(".tour1 > h2").forEach((h: Element) => gsap.from(h, { y: 60, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: on(h) }));
    q(".piaGrid figure").forEach((f: Element) => gsap.from(f, { scale: 0.88, y: 60, ease: "none", scrollTrigger: on(f, { start: "top bottom", end: "top 55%", scrub: 0.6 }) }));
  }, scroller);
  // la ventana entra escalando: se vuelve a medir cuando ya está en su tamaño
  const later = setTimeout(() => ScrollTrigger.refresh(), 700);
  const size = new ResizeObserver(() => ScrollTrigger.refresh());
  size.observe(scroller);
  return () => { clearTimeout(later); size.disconnect(); ctx.revert(); };
}
