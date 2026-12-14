"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import Desktop from "./Desktop";
import SafeScene from "./SafeScene";
import { steps } from "./tour-steps";
import { ALBUMS, bootMusic } from "./music";
import { TurntableTip } from "./Player";
import { useLang } from "../Providers";
import { frame, celFrame } from "./frame";
import { usePhone } from "./phone";
import { localize } from "@/lib/i18n";
import { ui } from "@/lib/content";
import type { Media } from "./Views";
import { mark, warn, watch } from "./debug";
import { track as ev, since } from "@/lib/track";
import "./compu.css";

/* el código del 3D empieza a bajar en cuanto llega este archivo, sin esperar a que React monte la página */
const loadScene = () => import("./Scene");
if (typeof window !== "undefined") { watch(); mark("descargando código 3D"); loadScene().then(() => mark("código 3D descargado"), (e) => warn("no bajó el código 3D", e)); }
/* las portadas del tocadiscos se piden ya, junto con el código 3D: antes empezaban a bajar hasta montar la escena, en serie detrás del código */
if (typeof window !== "undefined") ALBUMS.forEach((a) => { if (a.img) fetch(a.img).catch(() => {}); });
const Scene = dynamic(loadScene, { ssr: false });
const Walkthrough = dynamic(() => import("./Walkthrough"), { ssr: false });

export default function Compu({ media, initial, photo }: { media: Media; initial?: string; photo?: string }) {
  const [inside, setInside] = useState(false), [ready, setReady] = useState(false), [failed, setFailed] = useState(false);
  /* parked: la cámara ya llegó a la pantalla y no se mueve; el 3D deja de dibujar 60 veces por segundo detrás del escritorio */
  const [parked, setParked] = useState(false), parkWait = useRef(0);
  const tween = useRef(0);
  /* carga: el código del 3D llega (10%), bajan imágenes y texturas (hasta 85%), se preparan los gráficos (95%) */
  const [loaded, setLoaded] = useState(0), [warm, setWarm] = useState(false);
  const onLoad = useCallback((n: number) => setLoaded(n), []), onWarm = useCallback(() => setWarm(true), []);
  useEffect(() => { if (ready) mark("fundido de entrada"); }, [ready]);
  // embudo: ¿el cuarto termina de cargar o la persona se va antes?
  const loadedRef = useRef(0); loadedRef.current = loaded;
  useEffect(() => { if (ready) ev("cuarto-listo", { s: since() }); }, [ready]);
  useEffect(() => { if (failed) ev("3d-fallo", { s: since() }); }, [failed]);
  useEffect(() => {
    if (ready || failed) return;
    const leave = () => ev("salio-cargando", { s: since(), pct: Math.round(10 + loadedRef.current * 0.75) });
    addEventListener("pagehide", leave); return () => removeEventListener("pagehide", leave);
  }, [ready, failed]);
  useEffect(() => { if (failed) warn("el 3D falló: se muestra el escritorio plano"); }, [failed]);
  /* cel: en pantallas grandes, tocar el iPhone hace el zoom a él. embed: esta página corre dentro de ese iPhone (?cel), sin 3D */
  const celAway = useRef(false), cel = useRef(false), [celOn, setCel] = useState(false), [embed, setEmbed] = useState(false);
  /* recorrido: null = cerrado, -1 = la pregunta, 0 en adelante = el paso */
  const [tour, setTour] = useState<number | null>(null);
  const endTour = useCallback(() => setTour(null), []);
  /* mirando Propi sin salir del paso de proyectos; cambiar de paso lo quita */
  const [peek, setPeek] = useState(false);
  useEffect(() => setPeek(false), [tour]);
  const track = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), progress = useRef(0);

  useEffect(() => {
    const update = () => {
      const el = track.current!, v = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / (el.offsetHeight - innerHeight)));
      progress.current = v;
      clearTimeout(parkWait.current);
      if (v > 0.995) parkWait.current = window.setTimeout(() => setParked(true), 900); else setParked(false);
      stage.current!.style.setProperty("--p", String(v));
      const el2 = stage.current!, f = frame(el2.clientWidth, el2.clientHeight), c = celFrame(el2.clientWidth, el2.clientHeight);
      el2.style.setProperty("--sw", `${f.width}px`); el2.style.setProperty("--sh", `${f.height}px`);
      el2.style.setProperty("--cw", `${c.width}px`); el2.style.setProperty("--ch", `${c.height}px`);
      // de vuelta en el cuarto: el próximo zoom vuelve a ser a la laptop
      if (v > 0.5) celAway.current = true;
      if (v < 0.01 && cel.current && celAway.current) { cel.current = false; celAway.current = false; setCel(false); }
    };
    update();
    addEventListener("scroll", update, { passive: true }); addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, []);

  const { lang, toggle: toggleLang } = useLang(), phone = usePhone();
  const [canFull, setCanFull] = useState(false), [isFull, setIsFull] = useState(false);
  const toggleFull = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); };
  useEffect(() => {
    if (!document.fullscreenEnabled || window.top !== window) return; // dentro de la vista móvil (iframe) no aplica
    setCanFull(true);
    const key = (e: KeyboardEvent) => {
      if (e.key?.toLowerCase() !== "f" || e.repeat || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]")) return;
      toggleFull();
    };
    const change = () => setIsFull(!!document.fullscreenElement);
    addEventListener("keydown", key); document.addEventListener("fullscreenchange", change);
    return () => { removeEventListener("keydown", key); document.removeEventListener("fullscreenchange", change); };
  }, []);

  // scroll propio, con arranque y frenada suaves; cualquier gesto del usuario lo cancela
  const go = (end: boolean, toCel = false) => {
    // al entrar se decide a dónde va la cámara: el iPhone (si lo tocaron) o la laptop
    if (end) ev("entrar", { a: toCel ? "iphone" : "laptop" });
    if (end) { cel.current = toCel; celAway.current = false; setCel(toCel); }
    const from = scrollY, to = end ? track.current!.offsetHeight - innerHeight : 0;
    const time = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : end ? 2600 : 1800;
    const events = ["wheel", "touchstart", "keydown"] as const;
    const stop = () => { cancelAnimationFrame(tween.current); events.forEach((e) => removeEventListener(e, stop)); };
    stop();
    if (!time) return scrollTo({ top: to, behavior: "instant" });
    events.forEach((e) => addEventListener(e, stop, { passive: true }));
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / time)), k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      scrollTo({ top: from + (to - from) * k, behavior: "instant" });
      if (t < 1) tween.current = requestAnimationFrame(step); else stop();
    };
    tween.current = requestAnimationFrame(step);
  };

  // dentro del iPhone (?cel) no hay 3D: solo la pantalla del cel. Afuera, el cel avisa cuando lo bloquean
  useEffect(() => {
    if (new URLSearchParams(location.search).has("cel") && parent !== window) { setEmbed(true); setFailed(true); }
    const msg = (e: MessageEvent) => { if (e.origin === location.origin && e.data === "cel:exit" && cel.current) go(false); };
    const esc = (e: KeyboardEvent) => { if (e.key !== "Escape") return; if (parent !== window && new URLSearchParams(location.search).has("cel")) parent.postMessage("cel:exit", location.origin); else if (cel.current) go(false); };
    addEventListener("message", msg); addEventListener("keydown", esc);
    return () => { removeEventListener("message", msg); removeEventListener("keydown", esc); };
  }, []);

  // la música arranca encendida cuando la escena ya terminó de cargar (o si el 3D falló), para que no se trabe
  useEffect(() => { if (ready || failed) bootMusic(); }, [ready, failed]);

  // Con /proyectos/<slug> entra solo a la compu en cuanto la escena está lista
  useEffect(() => { if (initial && ready) go(true); }, [initial, ready]);

  // la primera visita pregunta por el recorrido; con un enlace directo a algo, no
  // aparece unos segundos después, para que primero se vea el cuarto
  useEffect(() => {
    if (!ready || initial) return;
    try { if (localStorage.getItem("recorrido-visto")) return; } catch {}
    const wait = window.setTimeout(() => {
      if (progress.current > 0.15) return;
      setTour(-1);
      // queda visto apenas sale, aunque recarguen sin contestar
      try { localStorage.setItem("recorrido-visto", "1"); } catch {}
    }, 1500);
    return () => clearTimeout(wait);
  }, [ready, initial]);
  // si entran a la compu sin contestar, la pregunta se quita
  useEffect(() => { if (inside && tour === -1) endTour(); }, [inside, tour, endTour]);

  // D abre el CV y R la versión rápida (solo afuera de la compu)
  const cv = encodeURI(lang === "es" ? "/Melissa Solorzano - CV.pdf" : "/Melissa Solorzano - Resume.pdf");
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = e.key?.toLowerCase();
      if ((k !== "d" && k !== "r") || e.repeat || e.metaKey || e.ctrlKey || e.altKey || inside || celOn || (e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]")) return;
      if (k === "d") window.open(cv, "_blank", "noopener");
      else window.open(localize("/simple", lang), "_blank", "noopener");
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [cv, inside, celOn, lang]);

  // A abre la compu (y la cierra si ya estás adentro)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key?.toLowerCase() !== "a" || e.repeat || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]")) return;
      setTimeout(() => (progress.current < 0.5 ? go(true) : go(false))); // después de que este mismo keydown cancele un scroll en curso
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  return (
    <main className={`compu ${failed ? "flat" : ""}`} ref={track}>
      <div className="cStage" ref={stage}>
        {/* foto del primer cuadro de la escena: se ve al instante mientras carga el 3D */}
        {!failed && <picture className="cPoster" aria-hidden>
          <source media="(orientation: portrait)" type="image/avif" srcSet="/compu/cuarto-vertical.avif?v=2" />
          <source media="(orientation: portrait)" srcSet="/compu/cuarto-vertical.jpg?v=2" />
          <source type="image/avif" srcSet="/compu/cuarto.avif?v=2" />
          <img src="/compu/cuarto.jpg?v=2" alt="" fetchPriority="high" />
        </picture>}
        {/* barra de carga del 3D, encima de la foto */}
        {!failed && (() => { const pct = ready ? 100 : warm ? 95 : Math.round(10 + loaded * 0.75);
          return <div className={`cLoad ${ready ? "done" : ""}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={lang === "es" ? "Cargando el cuarto" : "Loading the room"}>
            <img className="cSello" src="/compu/sello.svg" alt="" width={28} height={28} /><span><i style={{ width: `${pct}%` }} /></span><b>{pct}%</b></div>; })()}
        {/* quién soy, visible desde el primer cuadro; se va al hacer scroll */}
        {/* idioma, visible desde el primer momento arriba a la derecha; se va al entrar a la compu */}
        <div className="cTop" inert={inside || celOn}>
          <a className="cFull" href={cv} download aria-keyshortcuts="d" title={lang === "es" ? "Descargar mi CV (D)" : "Download my resume (D)"} aria-label={lang === "es" ? "Descargar mi CV" : "Download my resume"}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
          </a>
          {canFull && !failed && <button className="cFull" onClick={toggleFull} aria-keyshortcuts="f" title={`${isFull ? (lang === "es" ? "Salir de pantalla completa" : "Exit full screen") : (lang === "es" ? "Pantalla completa" : "Full screen")} (F)`} aria-label={isFull ? (lang === "es" ? "Salir de pantalla completa" : "Exit full screen") : (lang === "es" ? "Pantalla completa" : "Full screen")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{isFull ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}</svg>
          </button>}
          <button className="cLang" onClick={toggleLang} aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}>
            <span className={lang === "es" ? "on" : ""}>ES</span><span className={lang === "en" ? "on" : ""}>EN</span>
          </button>
        </div>
        {!failed && <header className="cHello" inert={inside || celOn}><img className="cLogo" src="/compu/logo.svg" alt="Melissa Solorzano" width={1001} height={323} fetchPriority="high" /><p className="sr">{ui.role[lang]} · {ui.place[lang]}</p></header>}
        {!failed && <div className={`cScene ${ready ? "ready" : ""}`} aria-hidden><SafeScene onFail={() => setFailed(true)}><Scene progress={progress} onLoad={onLoad} onWarm={onWarm} onInside={setInside} onReady={() => setReady(true)} onFail={() => setFailed(true)} cel={cel} parked={parked} onPhone={() => { if (progress.current <= 0.15) go(true, true); }} phoneLabel={lang === "es" ? "Ver versión móvil" : "View mobile version"} /></SafeScene></div>}
        {!failed && <TurntableTip show={ready && !inside} es={lang === "es"} />}
        <div className={`cIntro ${ready || failed ? "" : "wait"}`} inert={inside || failed || !ready || celOn} hidden={failed}>
          <button onClick={() => go(true)} aria-keyshortcuts="a"><kbd>A</kbd>{lang === "es" ? (phone ? "Abrir mi cel" : "Abrir mi compu") : (phone ? "Open my phone" : "Open my laptop")}</button>
          <a href={localize("/simple", lang)} target="_blank" rel="noopener" aria-keyshortcuts="r"><kbd>R</kbd>{lang === "es" ? "Versión rápida" : "Quick version"}</a>
        </div>
        {celOn && <iframe className={`celScreen ${inside ? "on" : ""}`} src={`${localize("/", lang)}?cel`} title={lang === "es" ? "Mi cel" : "My phone"} inert={!inside} />}
        <Desktop media={media} initial={initial} photo={photo} onTour={() => setTour(0)} tour={tour === null || tour < 0 ? null : peek ? "propi" : steps[tour].open} on={(inside && !celOn) || failed} exit={() => (embed ? parent.postMessage("cel:exit", location.origin) : go(false))} />
        {tour !== null && <Walkthrough step={tour} inside={(inside && !celOn) || failed} go={setTour} start={() => { ev("recorrido", { accion: "inicio" }); setTour(0); go(true); }} end={endTour} peek={peek} setPeek={setPeek} />}
      </div>
    </main>
  );
}
