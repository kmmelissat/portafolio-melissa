/* Vendly: toda la animación de scroll. Cada escena es una línea de tiempo atada al scroll de la ventana. */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");

export function play(scroller: HTMLElement, titles: string[]) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scroller.classList.add("still"); return; }
  const small = () => scroller.clientWidth < 720;

  const ctx = gsap.context((self) => {
    const q = (x: string) => self.selector!(x) as HTMLElement[];
    const scene = (name: string, scrub = 0.7) => gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: q(name)[0], scroller, start: "top top", end: "bottom bottom", scrub, invalidateOnRefresh: true } });
    const heads = (name: string) => gsap.from(q(`${name} .vyHead .vyW i`), { yPercent: 120, rotation: 6, stagger: 0.08, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: q(name)[0], scroller, start: "top 55%" } });

    /* ───── portada: se abre la tienda ───── */
    gsap.from(q(".vyLogo"), { yPercent: -160, rotation: -10, opacity: 0, duration: 1.1, delay: 0.2, ease: "bounce.out" });
    gsap.from(q(".vyHeroCopy > :not(.vyLogo)"), { y: 40, opacity: 0, duration: 0.8, stagger: 0.12, delay: 0.7, ease: "power3.out" });
    gsap.from(q(".vySunH"), { y: 260, duration: 2.2, ease: "power2.out" });
    gsap.from(q(".vyHero .vyAwning i"), { scaleY: 0, transformOrigin: "50% 0", stagger: 0.07, duration: 0.6, delay: 0.3, ease: "back.out(1.8)" });
    gsap.from(q(".vySignBoard"), { rotation: -40, y: -90, opacity: 0, transformOrigin: "50% 0", duration: 1.5, delay: 0.9, ease: "elastic.out(1,0.35)" });
    gsap.from(q(".vyWindow img"), { scale: 0, rotation: () => gsap.utils.random(-30, 30), duration: 0.6, stagger: 0.08, delay: 1.2, ease: "back.out(3)" });
    gsap.from(q(".vyPhoneLean"), { x: 220, rotation: 22, opacity: 0, duration: 1, delay: 1.7, ease: "back.out(1.4)" });
    gsap.to(q(".vyOpenSign"), { rotationX: 180, duration: 0.9, delay: 2.4, ease: "back.out(2.4)" });
    scene(".vyHero")
      .to(q(".vyHeroCopy"), { x: () => -scroller.clientWidth * 0.3, opacity: 0, scale: 0.9 }, 0)
      .to(q(".vyShop"), { scale: small() ? 1.6 : 2.7, transformOrigin: "26% 64%" }, 0)
      .to(q(".vyShopWrap"), { opacity: 0, duration: 0.35 }, 0.65)
      .to(q(".vySkyH .vyCloud"), { x: () => scroller.clientWidth * 0.3, stagger: 0.1 }, 0);

    /* ───── el día: el cielo, el sol, el reloj y seis escenas ───── */
    const day = scene(".vyDay", 0.8), dayEl = q(".vyDay")[0], N = 18;
    day.fromTo(q(".vySky .day"), { opacity: 0 }, { opacity: 1, duration: 2 }, 1.2).to(q(".vySky .dawn"), { opacity: 0, duration: 2 }, 1.2)
      .fromTo(q(".vySky .dusk"), { opacity: 0 }, { opacity: 1, duration: 2.4 }, 12.3).to(q(".vySky .day"), { opacity: 0, duration: 2.4 }, 12.3)
      .fromTo(q(".vySky .night"), { opacity: 0 }, { opacity: 1, duration: 2 }, 14.7).to(q(".vySky .dusk"), { opacity: 0, duration: 2 }, 14.7)
      .fromTo(q(".vyStars"), { opacity: 0 }, { opacity: 1, duration: 1.5 }, 15.2)
      .to(q(".vySky .vyCloud"), { opacity: 0.25, duration: 1.5 }, 15)
      .fromTo(dayEl, { "--night": 0 }, { "--night": 1, duration: 1.8 }, 15)
      .fromTo(q(".vySun"), { left: "12%", top: "96%", opacity: 1 }, { left: "50%", top: "8%", duration: 6.5, ease: "sine.out" }, 0)
      .to(q(".vySun"), { left: "86%", top: "76%", duration: 7, ease: "sine.in" }, 6.5)
      .to(q(".vySun"), { opacity: 0, duration: 0.6 }, 13.4)
      .fromTo(q(".vyMoon"), { left: "12%", top: "80%", opacity: 0 }, { left: "80%", top: "13%", opacity: 1, duration: 3, ease: "sine.out" }, 15)
      .fromTo(q(".vyBarDay i"), { scaleX: 0 }, { scaleX: 1, duration: N }, 0);

    /* cada escena entra y sale; la primera ya está puesta y la última se queda */
    const act = (i: number) => q(`.vyDay .a${i + 1}`)[0];
    for (let i = 0; i < 6; i++) {
      const s = i * 3;
      if (i > 0) day.fromTo(act(i), { opacity: 0, y: 50, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power2.out" }, s - 0.1);
      if (i < 5) day.to(act(i), { opacity: 0, y: -50, scale: 0.96, duration: 0.4, ease: "power2.in" }, s + 2.65);
    }
    day.set(act(0), { opacity: 1 }, 0);

    /* 08:00 · cuatro pantallas se abren como un abanico de cartas */
    const fan = q(".a1 .vyFan .vyDev");
    day.fromTo(fan, { y: 440, rotation: 0, opacity: 0 }, { y: 0, rotation: (i) => [-24, -8, 8, 24][i], opacity: 1, duration: 0.9, stagger: 0.12, ease: "back.out(1.3)" }, 0.15)
      .fromTo(q(".a1 .vyChips li"), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.15 }, 0.6);
    fan.forEach((el, i) => day.to(el, { y: -34, scale: 1.06, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" }, 1.3 + i * 0.3));

    /* 10:20 · los pedidos llegan y avanzan de columna */
    const colW = () => q(".a2 .vyLanes")[0].clientWidth / 4, ords = q(".a2 .vyOrd");
    const done = (el: HTMLElement, t: number) => day.fromTo(el.querySelector("u"), { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(4)" }, t);
    day.fromTo(ords, { y: -300, opacity: 0, rotation: () => gsap.utils.random(-12, 12) }, { y: 0, opacity: 1, rotation: 0, duration: 0.6, stagger: 0.15, ease: "bounce.out" }, 3.15)
      .fromTo(q(".a2 .vyToast"), { scale: 0, rotation: -10 }, { scale: 1, rotation: -3, duration: 0.4, ease: "back.out(3)" }, 3.5)
      .to(q(".a2 .vyToast"), { scale: 0, duration: 0.25 }, 4.3)
      .to(ords[0], { x: () => colW() * 3, duration: 1.4, ease: "power2.inOut" }, 4)
      .to(ords[1], { x: () => colW(), duration: 0.7, ease: "power2.inOut" }, 4.4)
      .to(ords[2], { x: () => colW(), duration: 0.7, ease: "power2.inOut" }, 4.8)
      .to(ords[3], { x: () => colW(), duration: 0.7, ease: "power2.inOut" }, 5.1)
      .fromTo(q(".a2 .vyDev"), { x: 240, opacity: 0, rotation: 10 }, { x: 0, opacity: 1, rotation: -3, duration: 0.7, ease: "back.out(1.4)" }, 4.6)
      .fromTo(q(".a2 .vyTap"), { scale: 0, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.6, repeat: 1 }, 5.3);
    done(ords[0], 5.4); done(ords[3], 5.8);

    /* 12:40 · los productos caen al estante, lo agotado se sella y entra uno nuevo */
    const stock = q(".a3 .vyGood:not(.new)");
    day.fromTo(stock, { y: -340, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.12, ease: "bounce.out" }, 6.15)
      .fromTo(q(".a3 .vyStock i"), { scaleX: 0 }, { scaleX: 1, duration: 0.6, stagger: 0.08 }, 6.8)
      .fromTo(q(".a3 .vyOut"), { scale: 3, rotation: -40, opacity: 0 }, { scale: 1, rotation: -12, opacity: 1, duration: 0.3, ease: "power4.in" }, 7.3)
      .fromTo(q(".a3 .vyDev"), { y: 440, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "back.out(1.2)" }, 7.2)
      .fromTo(q(".a3 .vyGood.new"), { scale: 0, rotation: -25, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.5, ease: "back.out(3)" }, 8);

    /* 15:00 · la línea se dibuja, la dona crece y los contadores suben */
    const rev = { v: 0 }, net = { v: 0 }, fmt = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    day.fromTo(q(".a4 .line"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3 }, 9.2)
      .fromTo(q(".a4 .area"), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 10)
      .fromTo(q(".a4 .vyChart circle"), { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.2, ease: "back.out(3)", transformOrigin: "50% 50%" }, 9.6)
      .to(rev, { v: 15420.5, duration: 1.4, onUpdate: () => { q(".vyRevNum")[0].textContent = fmt(rev.v); } }, 9.2)
      .to(net, { v: 6670.25, duration: 1.4, onUpdate: () => { q(".vyNetNum")[0].textContent = fmt(net.v); } }, 9.5);
    q(".a4 .seg").forEach((seg, i) => {
      const len = parseFloat(seg.getAttribute("stroke-dasharray")!.split(" ")[0]), full = seg.getAttribute("stroke-dasharray")!.split(" ")[1];
      day.fromTo(seg, { strokeDasharray: `0 ${full}` }, { strokeDasharray: `${len} ${full}`, duration: 0.5 }, 10 + i * 0.35);
    });
    day.fromTo(q(".a4 .vyDonut li"), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.15 }, 10.6)
      .fromTo(q(".a4 .vyDev"), { x: 200, opacity: 0, rotation: 10 }, { x: 0, opacity: 1, rotation: 3, duration: 0.7, ease: "back.out(1.4)" }, 9.7);

    /* 17:20 · la conversación se escribe sola */
    day.fromTo(q(".a5 .vyDev"), { x: -240, opacity: 0, rotation: -12 }, { x: 0, opacity: 1, rotation: -3, duration: 0.7, ease: "back.out(1.4)" }, 12.1)
      .fromTo(q(".a5 .vyChat header"), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, 12.2);
    q(".a5 .vyMsg").forEach((m, i) => day.fromTo(m, { y: 22, opacity: 0, scale: 0.85 }, { y: 0, opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, [12.5, 13.1, 13.7, 14.1][i]));
    day.fromTo(q(".a5 .vyTyping"), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 14.5);

    /* 19:40 · de noche: el modo oscuro, el resumen y el cartel de cerrado */
    const n12 = { v: 0 }, n798 = { v: 0 };
    day.fromTo(q(".a6 .vyDev"), { y: 360, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.15, ease: "back.out(1.2)" }, 15.2)
      .fromTo(q(".a6 .vySumm"), { scale: 0, rotation: -12 }, { scale: 1, rotation: (i) => (i ? 4 : -4), duration: 0.5, stagger: 0.2, ease: "back.out(3)" }, 16)
      .to(n12, { v: 12, duration: 0.9, snap: { v: 1 }, onUpdate: () => { q(".vyN12")[0].textContent = String(n12.v); } }, 16.1)
      .to(n798, { v: 798.74, duration: 1.1, onUpdate: () => { q(".vyN798")[0].textContent = n798.v.toFixed(2); } }, 16.1)
      .fromTo(q(".vyClosedSign"), { y: -140, rotation: -30, opacity: 0, transformOrigin: "50% 0" }, { y: 0, rotation: 0, opacity: 1, duration: 1.2, ease: "elastic.out(1,0.4)" }, 16.6)
      .to({}, { duration: 0.1 }, N);

    /* reloj: la hora y la escena actual siguen al scroll */
    const time = q(".vyTime")[0], name = q(".vyActName")[0], dots = q(".vyDots i");
    let last = -1;
    day.eventCallback("onUpdate", () => {
      const p = Math.min(1, day.progress()), mins = Math.round((8 * 60 + 14 * 60 * p) / 5) * 5, i = Math.min(5, Math.floor(Math.min(0.999, p) * 6));
      time.textContent = `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
      if (i !== last) { last = i; name.textContent = titles[i]; dots.forEach((el, k) => el.classList.toggle("on", k <= i)); }
    });

    /* ───── pasillo horizontal: el scroll recorre la tienda de lado ───── */
    heads(".vyReel");
    const track = q(".vyTrack")[0], items = q(".vyItem");
    scene(".vyReel")
      .fromTo(track, { x: 0 }, { x: () => -Math.max(0, track.scrollWidth - scroller.clientWidth), duration: 1 }, 0)
      .fromTo(items, { y: (i) => (i % 2 ? 46 : -46) }, { y: (i) => (i % 2 ? -46 : 46), duration: 1 }, 0)
      .fromTo(q(".vyHint"), { opacity: 1 }, { opacity: 0, duration: 0.15 }, 0.05);

    /* ───── etiquetas de precio: cuelgan, se mecen y cuentan ───── */
    heads(".vyTags");
    const tg = scene(".vyTags"), rows = q(".vyTagRow li");
    tg.fromTo(q(".vyRope"), { scaleX: 0 }, { scaleX: 1, duration: 0.6, transformOrigin: "0 50%" }, 0)
      .fromTo(rows, { y: -520, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.28, ease: "bounce.out" }, 0.4);
    q(".vyTag b").forEach((b, i) => {
      const to = Number(b.dataset.to), suf = b.dataset.suf ?? "", o = { v: 0 };
      tg.to(o, { v: to, duration: 0.8, snap: { v: 1 }, onUpdate: () => { b.textContent = Math.round(o.v) + suf; } }, 0.6 + i * 0.28);
    });
    tg.to({}, { duration: 1.4 });

    /* ───── editor: cada archivo se escribe línea por línea ───── */
    heads(".vyCode");
    const cd = scene(".vyCode"), files = q(".vyFile"), tabs = q(".vyTabs span"), notes = q(".vyFileNote span");
    gsap.set(files.slice(1), { opacity: 0 }); gsap.set(notes.slice(1), { opacity: 0 });
    files.forEach((f, i) => {
      const T = i * 3, lines = Array.from(f.querySelectorAll(".vyLn"));
      if (i > 0) cd.to(files[i - 1], { opacity: 0, duration: 0.3 }, T - 0.1).to(notes[i - 1], { opacity: 0, duration: 0.2 }, T - 0.1).fromTo(f, { opacity: 0 }, { opacity: 1, duration: 0.3 }, T);
      cd.to(tabs[i], { "--k": 1, duration: 0.2 }, T);
      if (i > 0) cd.to(tabs[i - 1], { "--k": 0, duration: 0.2 }, T);
      cd.fromTo(lines, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.14, stagger: 2.2 / lines.length }, T + 0.15);
      if (i > 0) cd.fromTo(notes[i], { opacity: 0 }, { opacity: 1, duration: 0.3 }, T + 0.2);
    });
    cd.to({}, { duration: 1.2 });

    /* ───── cierre ───── */
    gsap.from(q(".vyStack span"), { y: -260, rotation: () => gsap.utils.random(-50, 50), opacity: 0, duration: 1, stagger: 0.08, ease: "bounce.out", scrollTrigger: { trigger: q(".vyEnd")[0], scroller, start: "top 60%" } });
  }, scroller);

  const size = new ResizeObserver(() => ScrollTrigger.refresh());
  size.observe(scroller);
  return () => { size.disconnect(); ctx.revert(); };
}
