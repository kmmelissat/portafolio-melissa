"use client";
import { useEffect, useState } from "react";
import { projects } from "@/lib/content";
import { wallpaper } from "./wallpaper";
import Widgets from "./Widgets";
import { Icon } from "./icons";
import View, { type Media } from "./Views";
import { useLang } from "../Providers";

type App = { id: string; name: string; url: string; site?: string };
const short: Record<string, string> = { vogue: "Vogue", espino: "El Espino" };
const web: App[] = projects.map((p) => ({ id: p.slug, name: short[p.slug] ?? p.name, url: p.url?.replace("https://", "") ?? p.name, site: p.url }));
const system: App[] = [
  { id: "about", name: "Sobre mí", url: "Sobre mí" },
  { id: "cv", name: "Experiencia", url: "Experiencia" },
  { id: "contact", name: "Contacto", url: "Contacto" },
];

const junk = ["📄 portafolio_final_v7.fig", "🐛 bug-que-ya-arreglé.log", "🎨 comic-sans.ttf", "☕ frappe-vacio.png"];

export default function Desktop({ on, exit, media }: { on: boolean; exit: () => void; media: Media }) {
  const { lang, toggle } = useLang();
  const [open, setOpen] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [big, setBig] = useState(false);
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }));
    tick(); const a = setInterval(tick, 15000);
    return () => clearInterval(a);
  }, []);

  const launch = (id: string) => { setOpen((o) => (o.includes(id) ? o : [...o, id])); setActive(id); };
  const close = (id: string) => { setOpen((o) => o.filter((x) => x !== id)); setActive(null); };
  const [full, setFull] = useState(true);
  const finder: App = { id: "finder", name: "Finder", url: "Finder" };
  const apps: App = { id: "apps", name: "Apps", url: "Aplicaciones" };
  const trash: App = { id: "trash", name: "Papelera", url: "Papelera" };
  const all = [finder, apps, ...web, ...system, trash];
  const icon = (a: App) => (
    <button key={a.id} className="app" onClick={() => launch(a.id)}>
      <i aria-hidden><Icon id={a.id === "trash" && !full ? "empty" : a.id} /></i><span>{a.name}</span>{open.includes(a.id) && <b aria-label="abierta" />}
    </button>
  );
  const content = (a: App) => {
    if (a.id === "apps") return <div className="folder launch">{[...web, ...system].map(icon)}</div>;
    if (a.id === "finder") return (
      <div className="finder">
        <aside><strong>Favoritos</strong>{[apps, trash].map((x) => <button key={x.id} onClick={() => launch(x.id)}>{x.name}</button>)}</aside>
        <div>
          <h2>Proyectos</h2><div className="folder">{web.map(icon)}</div>
          <h2>Sobre Melissa</h2><div className="folder">{system.map(icon)}</div>
        </div>
      </div>
    );
    return (
      <div className="bin">
        {full ? <><ul>{junk.map((j) => <li key={j}>{j}</li>)}</ul><button onClick={() => setFull(false)}>Vaciar papelera</button></> : <p>La papelera está vacía ✨</p>}
      </div>
    );
  };
  const running = web.filter((a) => open.includes(a.id));

  return (
    <div className={`os ${on ? "on" : ""}`} inert={!on}>
      <div className="paper" style={{ backgroundImage: `url(${wallpaper})` }} />
      <div className="notch" aria-hidden />
      <div className="menubar"><span><strong>♡ Melissa</strong></span><span><button onClick={toggle} aria-label="Cambiar idioma">{lang === "es" ? "EN" : "ES"}</button><button onClick={exit}>Cerrar laptop</button> {time}</span></div>

      <h2 className="sr">Escritorio de Melissa Torres, desarrolladora fullstack</h2>
      <Widgets />

      <nav className="icons" aria-label="Proyectos">{web.map(icon)}</nav>

      {all.filter((a) => open.includes(a.id)).map((a) => (
        <section key={a.id} className={`win ${active === a.id ? "show" : ""} ${big ? "big" : ""}`} inert={active !== a.id} aria-label={a.name}>
          <header>
            <div className="lights">
              <button className="r" onClick={() => close(a.id)} aria-label="Cerrar" /><button className="y" onClick={() => setActive(null)} aria-label="Minimizar" /><button className="g" onClick={() => setBig(!big)} aria-label="Agrandar" />
            </div>
            <div className="title">{a.name}</div>
            {a.site ? <a href={a.site} target="_blank" rel="noreferrer" className="tool" aria-label={`Abrir ${a.url}`}>↗</a> : <span className="tool" />}
          </header>
          {["finder", "apps", "trash"].includes(a.id) ? content(a) : <View id={a.id} media={media} />}
        </section>
      ))}

      <nav className="osDock" aria-label="Dock">
        {[finder, apps, ...system].map(icon)}
        {running.length > 0 && <hr />}
        {running.map(icon)}
        <hr />
        {icon(trash)}
      </nav>
    </div>
  );
}
