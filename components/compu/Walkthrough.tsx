"use client";
/* recorrido guiado: oscurece la pantalla, pregunta si lo quieren y va iluminando cada cosa dentro de la compu */
import { useEffect, useRef, useState } from "react";
import { useLang } from "../Providers";
import { localize } from "@/lib/i18n";
import { track } from "@/lib/track";
import { usePhone } from "./phone";
import { steps } from "./tour-steps";

type Box = { x: number; y: number; w: number; h: number; W: number; H: number };

/* step -1 es la pregunta inicial */
export default function Walkthrough({ step, inside, go, start, end, peek, setPeek }: { peek: boolean; setPeek: (v: boolean) => void; step: number; inside: boolean; go: (step: number) => void; start: () => void; end: () => void }) {
  const { lang } = useLang(), phone = usePhone(), es = lang === "es";
  const root = useRef<HTMLDivElement>(null), [box, setBox] = useState<Box | null>(null);
  const asking = step < 0, visible = asking || inside;

  useEffect(() => {
    const el = root.current;
    if (!el || !visible) return;
    // con el recorrido abierto, la rueda y el dedo no mueven la página
    const block = (e: Event) => e.preventDefault();
    el.addEventListener("wheel", block, { passive: false }); el.addEventListener("touchmove", block, { passive: false });
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") return end();
      if (step < 0 || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      e.preventDefault();
      // en el último paso la flecha no cierra: para eso está el botón
      go(Math.max(0, Math.min(steps.length - 1, step + (e.key === "ArrowRight" ? 1 : -1))));
    };
    addEventListener("keydown", esc);
    // la zona iluminada: la unión de todo lo que calza con el selector. Se vuelve a medir porque los íconos entran animados
    const measure = () => {
      const at = peek ? "" : phone && steps[step]?.open === "projects" ? ".icons [data-app]" : steps[step]?.at;
      const all = at ? [...el.parentElement!.querySelectorAll(`.os ${at}`)].map((x) => x.getBoundingClientRect()).filter((r) => r.width) : [];
      if (!all.length) return setBox(null);
      const o = el.getBoundingClientRect(), x = Math.min(...all.map((r) => r.left)) - 8, y = Math.min(...all.map((r) => r.top)) - 8;
      setBox({ x: x - o.left, y: y - o.top, w: Math.max(...all.map((r) => r.right)) + 8 - x, h: Math.max(...all.map((r) => r.bottom)) + 8 - y, W: o.width, H: o.height });
    };
    measure();
    const timer = setInterval(measure, 200);
    return () => { clearInterval(timer); el.removeEventListener("wheel", block); el.removeEventListener("touchmove", block); removeEventListener("keydown", esc); };
  }, [step, visible, end, phone, go, peek]);

  if (!visible) return null;
  const s = steps[step], last = step === steps.length - 1;
  // la tarjeta va del lado donde haya más espacio respecto a lo iluminado
  const place: React.CSSProperties | undefined = box ? {
    left: Math.max(12, Math.min(box.W - 332, box.x + box.w / 2 - 160)),
    // encima o debajo, donde quepa; si lo iluminado llena la pantalla, pegada abajo. Siempre se anula el otro lado: con top y bottom a la vez se estira
    ...(Math.max(box.y, box.H - box.y - box.h) < 220 ? { top: "auto", bottom: 12, ...(box.W > 700 && { left: "auto", right: 16 }) } // ventana abierta: a la esquina
      : box.y > box.H - box.y - box.h ? { top: "auto", bottom: box.H - box.y + 14 } : { top: box.y + box.h + 14 }),
  } : undefined;

  return (
    <div className={`wTour ${box ? "spot" : ""} ${peek ? "peek" : ""}`} ref={root} role="dialog" aria-modal="true" aria-label={es ? "Recorrido" : "Walkthrough"}>
      {box && <i className="tHole" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />}
      <div className={`tCard ${asking ? "ask" : ""} ${peek ? "peek" : box ? "" : "mid"}`} style={place}>
        {asking ? <>
          <img src="/melissa.jpg" alt="" />
          <h2>{es ? "Hola, soy Melissa" : "Hi, I'm Melissa"}</h2>
          <p>{es ? `Te invito a un breve recorrido por mi portafolio.` : `Let me give you a short tour of my portfolio.`}</p>
          <div><button className="main" onClick={start} autoFocus>{es ? "Iniciar recorrido" : "Start the tour"}</button><button className="skip" onClick={end}>{es ? "Omitir" : "Skip"}</button></div>
        </> : <>
          <span className="tDots" role="img" aria-label={`${step + 1} / ${steps.length}`}>{steps.map((_, i) => <i key={i} className={i === step ? "on" : ""} />)}</span>
          <h2>{s[lang][0]}</h2>
          <p>{s[lang][1]}</p>
          {steps[step].open === "projects" && <button className="alt tMore" onClick={() => setPeek(!peek)}>{peek ? (es ? "Volver a la lista" : "Back to the list") : (es ? "Ver Propi, mi proyecto destacado" : "See Propi, my featured project")}</button>}
          {last && <p className="tLinks">
            <a href={encodeURI(es ? "/Melissa Solorzano - CV.pdf" : "/Melissa Solorzano - Resume.pdf")} download onClick={() => track("cv", { accion: "descargar" })}>{es ? "Descargar CV" : "Download resume"}</a>
            <a href={localize("/simple", lang)} target="_blank" rel="noopener" onClick={() => track("recorrido", { accion: "simple" })}>{es ? "Versión resumida" : "Summary version"}</a>
          </p>}
          <div>
            {!last && <button className="skip" onClick={end}>{es ? "Omitir" : "Skip"}</button>}
            {step > 0 && <button className="alt" onClick={() => go(step - 1)}>{es ? "Atrás" : "Back"}</button>}
            <button className="main" onClick={() => (last ? end() : go(step + 1))} autoFocus>{last ? (es ? "Finalizar" : "Finish") : (es ? "Siguiente" : "Next")}</button>
          </div>
        </>}
      </div>
    </div>
  );
}
