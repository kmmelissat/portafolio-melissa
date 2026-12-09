"use client";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { track } from "@/lib/track";

gsap.registerPlugin(ScrollTrigger, SplitText);

/* Animaciones del fanzine. El CSS deja la portada oculta hasta que esto arranca (o 2.5 s, si el JS falla). */
export default function ZineMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".zine");
    if (!root) return;
    const mm = gsap.matchMedia();

    /* analítica: hasta dónde baja la gente (una vez por sección) */
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      track("simple-llego", { a: (e.target as HTMLElement).dataset.track! });
      seen.unobserve(e.target);
    }), { threshold: 0.3 });
    root.querySelectorAll<HTMLElement>("[data-track]").forEach((el) => seen.observe(el));
    let ready = false;

    document.fonts.ready.then(() => {
      if (ready) return;
      ready = true;
      root.classList.add("go");

      mm.add({ motion: "(prefers-reduced-motion: no-preference)", fine: "(pointer: fine)" }, (c) => {
        const { motion, fine } = c.conditions!;
        if (!motion) return;
        const q = gsap.utils.selector(root);

        /* ---------- Portada ---------- */
        const head = SplitText.create(q(".zHead > span:not(.zSr)"), { type: "chars", mask: "chars" });
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        intro
          .from(q(".zMast > *"), { yPercent: -120, opacity: 0, duration: .8, stagger: .08 })
          // el logo no se anima: es el elemento LCP y ocultarlo retrasaba la carga medida ~2 s
          .from(head.chars, { yPercent: 110, rotate: () => gsap.utils.random(-25, 25), duration: 1, stagger: { each: .025, from: "start" } }, .45)
          .from(q(".zMark"), { "--mark": 0, duration: .7, ease: "power3.inOut" }, 1.15)
          .from(q(".zMe"), { y: -window.innerHeight, rotate: -35, duration: 1.6, ease: "elastic.out(1, .55)" }, .7)
          .from(q(".zStamp"), { scale: 3.2, rotate: -90, opacity: 0, duration: .45, ease: "power4.in" }, 1.5)
          .to(q(".zCover"), { x: 6, duration: .05, repeat: 5, yoyo: true, ease: "none", clearProps: "x" }, ">")
          .from(q(".zDeck"), { clipPath: "inset(0 0 100% 0)", y: 20, duration: .9 }, 1.4)
          .from(q(".zCoupon"), { x: -80, rotate: -12, opacity: 0, duration: 1, ease: "back.out(2)" }, 1.6)
          .from(q(".zMe figcaption"), { scale: 0, rotate: -40, duration: .6, ease: "back.out(3)" }, 1.9);

        gsap.to(q(".zMe"), { rotate: "-=3", duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 2.3 });
        gsap.to(q(".zStamp"), { rotate: "+=360", duration: 30, ease: "none", repeat: -1, delay: 2 });

        /* la portada se aleja al bajar */
        gsap.to(q(".zHead"), { yPercent: -18, ease: "none", scrollTrigger: { trigger: q(".zCover")[0], start: "top top", end: "bottom top", scrub: true } });
        gsap.to(q(".zMe"), { yPercent: 30, ease: "none", scrollTrigger: { trigger: q(".zCover")[0], start: "top top", end: "bottom top", scrub: true } });

        /* parallax con el mouse */
        if (fine) {
          const layers = [[".zHead", 14], [".zMe", -28], [".zStamp", 40], [".zLogo", 8]] as const;
          const movers = layers.map(([sel, d]) => ({ x: gsap.quickTo(q(sel), "x", { duration: .9, ease: "power3" }), y: gsap.quickTo(q(sel), "y", { duration: .9, ease: "power3" }), d }));
          const cover = q(".zCover")[0] as HTMLElement;
          const move = (e: PointerEvent) => {
            const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
            movers.forEach((m) => { m.x(nx * m.d); m.y(ny * m.d); });
          };
          cover.addEventListener("pointermove", move);

          /* botones magnéticos */
          q(".zCoupon, .zMail, .zLinks a, .zNav a, .zMore").forEach((el: HTMLElement) => {
            const x = gsap.quickTo(el, "x", { duration: .5, ease: "elastic.out(1,.4)" }), y = gsap.quickTo(el, "y", { duration: .5, ease: "elastic.out(1,.4)" });
            el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * .35); y((e.clientY - r.top - r.height / 2) * .35); });
            el.addEventListener("pointerleave", () => { x(0); y(0); });
          });
        }

        /* ---------- Títulos: letras que suben por una máscara ---------- */
        q(".zFeature > h2, .zClass > h2, .zBack h2, .zToc h2").forEach((h: HTMLElement) => {
          const s = SplitText.create(h, { type: "lines,words,chars", mask: "lines" });
          gsap.from(s.chars, { yPercent: 120, rotate: 12, duration: 1, ease: "expo.out", stagger: .018, scrollTrigger: { trigger: h, start: "top 85%" } });
        });
        q(".zKicker").forEach((k: HTMLElement) => {
          const s = SplitText.create(k, { type: "chars" });
          gsap.from(s.chars, { opacity: 0, duration: .05, stagger: .03, ease: "none", scrollTrigger: { trigger: k, start: "top 90%" } });
        });

        /* índice: las líneas punteadas se estiran */
        gsap.from(q(".zToc li"), { x: -40, opacity: 0, stagger: .1, duration: .8, ease: "power3.out", scrollTrigger: { trigger: q(".zToc")[0], start: "top 85%" } });
        gsap.from(q(".zToc i"), { scaleX: 0, transformOrigin: "left", stagger: .1, duration: 1.2, ease: "power2.inOut", scrollTrigger: { trigger: q(".zToc")[0], start: "top 85%" } });

        /* ---------- 72 %: cuenta, gira y se encierra en el círculo ---------- */
        const big = q(".zBig")[0] as HTMLElement | undefined;
        if (big?.firstChild?.nodeType === 3) {
          const node = big.firstChild as Text, txt = node.data, n = parseFloat(txt.replace(/[^\d.]/g, ""));
          if (!isNaN(n)) {
            const o = { v: 0 }, suffix = txt.replace(/^[\d.,]+/, "");
            gsap.timeline({ scrollTrigger: { trigger: big, start: "top 80%" } })
              .from(big, { scale: .2, rotate: -20, duration: 1.2, ease: "elastic.out(1,.5)" })
              .to(o, { v: n, duration: 1.6, ease: "power3.out", onUpdate: () => { node.data = `${Math.round(o.v)}${suffix}`; } }, 0)
              .fromTo(q(".zPull svg path"), { strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut", stagger: .3 }, .6)
              .from(q(".zPull p"), { x: 60, opacity: 0, duration: .9, ease: "power3.out" }, .5);
          }
        }

        /* ---------- Columnas ---------- */
        q(".zCols article").forEach((a: HTMLElement, i: number) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: a, start: "top 85%" }, delay: i * .12 });
          tl.from(a.querySelector("h3"), { yPercent: 100, opacity: 0, duration: .8, ease: "expo.out" })
            .from(a.querySelector("h3"), { "--line": 0, duration: 1, ease: "power3.inOut" }, "<.2")
            .from(a.querySelectorAll(".zMeta, p:not(.zFacts), li"), { y: 24, opacity: 0, stagger: .05, duration: .6, ease: "power3.out" }, "<.1")
            .from(a.querySelector(".zFacts"), { scale: 0, rotate: -15, duration: .7, ease: "back.out(2.5)" }, "-=.3");
        });

        /* ---------- Clasificados: llegan volando y se inclinan con la velocidad ---------- */
        ScrollTrigger.batch(q(".zAd"), {
          start: "top 92%",
          onEnter: (els) => gsap.from(els, { y: 140, rotate: () => gsap.utils.random(-10, 10), opacity: 0, scale: .9, duration: 1.1, ease: "expo.out", stagger: .08 }),
        });
        q(".zCut img").forEach((img: HTMLElement) =>
          gsap.fromTo(img, { yPercent: -10, scale: 1.2 }, { yPercent: 10, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } }));
        const skew = gsap.quickTo(q(".zAds"), "skewY", { duration: .5, ease: "power3" });
        ScrollTrigger.create({ trigger: q(".zAds")[0], start: "top bottom", end: "bottom top", onUpdate: (s) => skew(gsap.utils.clamp(-4, 4, s.getVelocity() / -400)) });
        q(".zClass .zUnder path").forEach((p: Element) =>
          gsap.fromTo(p, { strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut", scrollTrigger: { trigger: p, start: "top 85%" } }));

        /* herramientas */
        // stickers: se pegan de golpe, uno tras otro, y la cinta se estira
        q(".zPack").forEach((b: HTMLElement) => gsap.timeline({ scrollTrigger: { trigger: b, start: "top 88%" } })
          .from(b.querySelector(".zTape"), { scaleX: 0, transformOrigin: "left", duration: .5, ease: "power3.out" })
          .from(b.querySelectorAll(".zSticker"), { scale: 1.8, opacity: 0, y: -20, duration: .35, ease: "power4.in", stagger: .045 }, .15));

        /* ---------- Contraportada ---------- */
        gsap.from(q(".zBack"), { yPercent: 18, rotate: -2, ease: "none", scrollTrigger: { trigger: q(".zBack")[0], start: "top bottom", end: "top 40%", scrub: true } });
        gsap.timeline({ scrollTrigger: { trigger: q(".zBack")[0], start: "top 60%" } })
          .from(q(".zBack > p:not(.zKicker):not(.zColophon)"), { y: 30, opacity: 0, duration: .7, ease: "power3.out" }, .5)
          .from(q(".zMail"), { scale: .3, rotate: -12, opacity: 0, duration: 1.2, ease: "elastic.out(1,.5)" }, .6)
          .fromTo(q(".zMail .zUnder path"), { strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut", stagger: .2 }, 1)
          .from(q(".zLinks a"), { y: 40, opacity: 0, rotate: () => gsap.utils.random(-15, 15), stagger: .07, duration: .8, ease: "back.out(2)" }, 1);

        return () => {};
      });
    });

    return () => { ready = true; seen.disconnect(); mm.revert(); root.classList.remove("go"); };
  }, []);
  return null;
}
