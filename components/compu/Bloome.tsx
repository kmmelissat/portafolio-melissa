"use client";
/* La historia de bloomé: capítulos que aparecen con el scroll y el video de la landing */
import { useEffect, useRef } from "react";
import { useLang } from "../Providers";
import { projects, ui } from "@/lib/content";
import type { Shot } from "@/lib/shots";
import "./bloome.css";

const copy = {
  es: {
    title: ["No la encontré.", "Así que la estoy haciendo."],
    one: "Capítulo 1 · La búsqueda", oneTitle: "“¿En qué se me fue el dinero?”",
    oneText: "Quería una respuesta sin tener que anotar cada café. Busqué una app que me la diera y ninguna era para mí.",
    no: ["Anotar todo a mano", "Una hoja de cálculo más", "Que no hable con mi banco", "Que parezca declaración de impuestos"],
    two: "Capítulo 2 · El prototipo", twoTitle: "Entonces abrí el editor.",
    twoText: "Empecé a prototipar la app que yo quería usar: bonita, tranquila y pensada para el teléfono.",
    video: "La landing de demo, de arriba a abajo", demo: "Diseño de demo con datos de ejemplo", visit: "Ver la demo",
    three: "Capítulo 3 · Las conexiones", threeTitle: "La idea: que se anote sola.",
    flow: ["El banco manda un correo", "bloomé lo lee", "El gasto queda registrado"],
    four: "Continuará…", fourTitle: "Dónde va hoy",
    status: [["Backend", "Listo", "done"], ["Diseños de demo", "Listos", "done"], ["La app completa", "En construcción", "wip"]],
  },
  en: {
    title: ["I couldn't find it.", "So I'm building it."],
    one: "Chapter 1 · The search", oneTitle: "“Where did my money go?”",
    oneText: "I wanted an answer without writing down every coffee. I looked for an app that could give it to me and none felt like mine.",
    no: ["Typing everything by hand", "One more spreadsheet", "No link to my bank", "Feeling like a tax return"],
    two: "Chapter 2 · The prototype", twoTitle: "So I opened the editor.",
    twoText: "I started prototyping the app I wanted to use: pretty, calm and made for the phone.",
    video: "The demo landing page, top to bottom", demo: "Demo design with sample data", visit: "See the demo",
    three: "Chapter 3 · The connections", threeTitle: "The idea: it logs itself.",
    flow: ["The bank sends an email", "bloomé reads it", "The expense is logged"],
    four: "To be continued…", fourTitle: "Where it stands",
    status: [["Backend", "Done", "done"], ["Demo designs", "Done", "done"], ["The full app", "In progress", "wip"]],
  },
};

export default function Bloome({ video }: { video?: Shot }) {
  const { lang } = useLang();
  const c = copy[lang], p = projects.find((x) => x.slug === "bloome")!;
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver((all) => all.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)), { root: root.current, threshold: 0.25 });
    root.current!.querySelectorAll("section").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [lang]);

  return (
    <div className="pv bl" ref={root} key={lang}>
      <section className="blOpen">
        <i className="coin a" aria-hidden>$</i><i className="coin b" aria-hidden>¢</i><i className="coin c" aria-hidden>$</i>
        <p className="blTag">{p.name} · {p.role[lang]} · {p.period[lang]}</p>
        <h1><span>{c.title[0]}</span><em>{c.title[1]}</em></h1>
      </section>

      <section>
        <p className="blTag">{c.one}</p><h2>{c.oneTitle}</h2><p>{c.oneText}</p>
        <ul className="blNo">{c.no.map((x, i) => <li key={x} style={{ "--i": i } as React.CSSProperties}><s>{x}</s></li>)}</ul>
      </section>

      <section>
        <p className="blTag">{c.two}</p><h2>{c.twoTitle}</h2><p>{c.twoText}</p>
        {video?.src && <figure>
          <div className="blBar" aria-hidden><i /><i /><i /><span>bloome-beta.vercel.app</span></div>
          <video src={video.src} autoPlay muted loop playsInline controls aria-label={c.video} />
          <figcaption>{c.demo}</figcaption>
        </figure>}
        {p.url && <a className="blBtn" href={p.url} target="_blank" rel="noreferrer">{c.visit} ↗</a>}
      </section>

      <section>
        <p className="blTag">{c.three}</p><h2>{c.threeTitle}</h2>
        <ol className="blFlow">{c.flow.map((x, i) => <li key={x} style={{ "--i": i } as React.CSSProperties}><b aria-hidden>{["✉️", "🌸", "✅"][i]}</b>{x}</li>)}</ol>
      </section>

      <section>
        <p className="blTag">{c.four}</p><h2>{c.fourTitle}</h2>
        <ul className="blStatus">{c.status.map(([what, state, kind], i) => <li key={what} className={kind} style={{ "--i": i } as React.CSSProperties}><span>{what}</span><b>{state}</b></li>)}</ul>
        <p className="blSmall">{ui.stack[lang]}: {p.stack.join(" · ")}</p>
      </section>
    </div>
  );
}
