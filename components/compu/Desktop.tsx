"use client";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { projects, pending } from "@/lib/content";
import { wallpaper } from "./wallpaper";
import Widgets from "./Widgets";
import { Icon } from "./icons";
import View, { type Media } from "./Views";
import { useLang } from "../Providers";
import { localize } from "@/lib/i18n";
import { usePhone } from "./phone";
import Safari from "./Safari";
import Mail from "./Mail";
import dynamic from "next/dynamic";
import { labRoute } from "./lab-route";
const Lab = dynamic(() => import("./Lab"));
import MenuBar, { type Menu } from "./MenuBar";
import Finder from "./Finder";
import Launchpad from "./Launchpad";

type App = { id: string; name: string; url: string; site?: string };
/* proyectos estrella: van primero y llevan insignia */
const featured = ["propi", "boxful"];
const rank = (id: string) => (featured.includes(id) ? featured.indexOf(id) : featured.length);
const short: Record<string, string> = { vogue: "Vogue", espino: "El Espino", cicd: "CI/CD" };
const web: App[] = projects.map((p) => ({ id: p.slug, name: short[p.slug] ?? p.name, url: p.url?.replace("https://", "") ?? p.name, site: p.url }))
  .concat(pending.map((p) => ({ id: p.slug, name: p.name, url: p.name, site: undefined })))
  .sort((a, b) => rank(a.id) - rank(b.id));

/* rutas de las ventanas del sistema (los proyectos van en /proyectos/[slug]) */
export const systemRoutes: Record<string, string> = { about: "/sobre-mi", cv: "/experiencia", contact: "/contacto" };

/* CV en PDF (public/): en español el CV, en inglés el resume */
const resume = { es: "/Melissa Solorzano - CV.pdf", en: "/Melissa Solorzano - Resume.pdf" };

const junk = {
  es: ["📄 portafolio_final_v7.fig", "🐛 bug-que-ya-arreglé.log", "🎨 comic-sans.ttf", "☕ frappe-vacio.png"],
  en: ["📄 portfolio_final_v7.fig", "🐛 bug-i-already-fixed.log", "🎨 comic-sans.ttf", "☕ empty-frappe.png"],
};

export default function Desktop({ on, exit, media, initial, photo, onTour, tour }: { onTour: () => void; tour: string | null; on: boolean; exit: () => void; media: Media; initial?: string; photo?: string }) {
  const { lang, toggle } = useLang(), phone = usePhone();
  const [open, setOpen] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [big, setBig] = useState(false);
  /* historial de Safari, y cambio sin animación entre pestañas */
  const [past, setPast] = useState<{ list: string[]; i: number }>({ list: [], i: -1 });
  const [instant, setInstant] = useState(false);
  const isWeb = (id: string | null) => web.some((a) => a.id === id);
  const show = (id: string) => { setInstant(isWeb(active) && isWeb(id)); setOpen((o) => { const rest = id === "apps" ? o : o.filter((x) => x !== "apps"); return rest.includes(id) ? rest : [...rest, id]; }); setActive(id); };
  const launch = (id: string) => {
    track("abrir", { app: id });
    if (projects.some((p) => p.slug === id)) track("proyecto", { slug: id, origen: initial === id && open.length === 0 ? "url" : "cuarto" });
    show(id);
    if (isWeb(id)) setPast((p) => (p.list[p.i] === id ? p : { list: [...p.list.slice(0, p.i + 1), id], i: p.i + 1 }));
  };
  const travel = (step: number) => {
    const i = past.i + step, id = past.list[i];
    if (!id) return undefined;
    return () => { setPast({ ...past, i }); show(id); };
  };
  const close = (id: string) => { setInstant(false); setOpen((o) => o.filter((x) => x !== id)); setActive(null); };
  const closeTab = (id: string) => {
    const tabs = open.filter(isWeb), k = tabs.indexOf(id), next = tabs[k + 1] ?? tabs[k - 1];
    if (id !== active) return setOpen((o) => o.filter((x) => x !== id));
    if (next) show(next);
    setOpen((o) => o.filter((x) => x !== id));
    if (!next) setActive(null);
  };
  /* abre el proyecto de la URL una sola vez, y mantiene la URL al día para poder compartirla */
  const opened = useRef(false);
  useEffect(() => { if (on && initial && !opened.current) { opened.current = true; launch(initial); } });
  /* el recorrido abre cada sección. Usa show y no launch para no contar como visita de la persona.
     "projects" es el Finder en esa carpeta; en el cel, el inicio ya muestra los proyectos */
  const [finderAt, setFinderAt] = useState<"recent" | "projects">("recent");
  useEffect(() => {
    if (!on || tour === null) return;
    if (!tour || (tour === "projects" && phone)) setActive(null);
    else if (tour === "projects") { setFinderAt("projects"); show("finder"); }
    else show(tour);
  }, [on, tour, phone]);
  const seen = useRef(!initial);
  useEffect(() => {
    if (active) seen.current = true;
    if (!on || !seen.current) return;
    const path = active === "lab" ? labRoute.path : active && systemRoutes[active] ? systemRoutes[active] : active && projects.some((p) => p.slug === active) ? `/proyectos/${active}` : "/";
    const url = localize(path, lang);
    if (location.pathname !== url) history.replaceState(null, "", url);
  }, [on, active, initial, lang]);
  const [full, setFull] = useState(true);
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const named = (id: string, es: string, en: string): App => ({ id, name: t(es, en), url: t(es, en) });
  const system: App[] = [named("about", "Sobre mí", "About me"), named("cv", "Experiencia", "Experience"), named("lab", "Fotos", "Photos"), named("contact", "Contacto", "Contact")];
  const finder: App = { id: "finder", name: "Finder", url: "Finder" };
  const apps: App = { id: "apps", name: "Apps", url: t("Aplicaciones", "Applications") };
  const trash: App = named("trash", "Papelera", "Trash");
  const all = [finder, apps, ...web, ...system, trash];
  const pdf = encodeURI(resume[lang]);
  const resumeFile = (
    <a key="resume" className="app" href={pdf} target="_blank" rel="noopener" aria-label={t("Ver mi CV (PDF)", "View my resume (PDF)")}>
      <i aria-hidden><Icon id="pdf" /></i><span>{t("CV.pdf", "Resume.pdf")}</span>
    </a>
  );
  const icon = (a: App) => (
    <button key={a.id} data-app={a.id} className="app" onClick={() => (a.id === "apps" && active === "apps" ? close("apps") : launch(a.id))}>
      <i aria-hidden><Icon id={a.id === "trash" && !full ? "empty" : a.id} /></i><span>{a.name}</span>{open.includes(a.id) && <b aria-label={t("abierta", "open")} />}
    </button>
  );
  const content = (a: App) => {
    return (
      <div className="bin">
        {full ? <><ul>{junk[lang].map((j) => <li key={j}>{j}</li>)}</ul><button onClick={() => setFull(false)}>{t("Vaciar papelera", "Empty Trash")}</button></> : <p>{t("La papelera está vacía ✨", "The trash is empty ✨")}</p>}
      </div>
    );
  };
  const running = web.filter((a) => open.includes(a.id));

  const current = all.find((a) => a.id === active);
  const onWindow = (run: () => void) => (current ? run : undefined);
  const minimize = () => { setInstant(false); setActive(null); };
  const zoom = () => { setInstant(false); setBig(!big); };
  const menus: Menu[] = [
    { id: "apple", title: "Apple", items: [{ label: t("Sobre Melissa", "About Melissa"), run: () => launch("about") }, { label: t("Ver recorrido", "Take the tour"), run: () => { setActive(null); onTour(); } }, "-", { label: t("Ver CV", "View Resume"), run: () => { track("cv", { accion: "ver" }); window.open(pdf, "_blank", "noopener"); } }, { label: t("Descargar CV", "Download Resume"), run: () => { track("cv", { accion: "descargar" }); const a = document.createElement("a"); a.href = pdf; a.download = ""; a.click(); } }, "-", { label: t("Switch to English", "Cambiar a español"), run: toggle }, "-", { label: t("Cerrar laptop", "Close laptop"), run: exit, keys: "A" }] },
    { id: "file", title: t("Archivo", "File"), items: [{ label: t("Nueva ventana de Finder", "New Finder Window"), run: () => launch("finder") }, { label: t("Cerrar ventana", "Close Window"), run: onWindow(() => close(active!)) }] },
    { id: "edit", title: t("Edición", "Edit"), items: [{ label: t("Deshacer", "Undo") }, "-", { label: t("Cortar", "Cut") }, { label: t("Copiar", "Copy") }, { label: t("Pegar", "Paste") }] },
    { id: "view", title: t("Visualización", "View"), items: [{ label: big ? t("Reducir ventana", "Shrink Window") : t("Agrandar ventana", "Enlarge Window"), run: onWindow(zoom) }] },
    { id: "go", title: t("Ir", "Go"), items: [apps, ...web].map((a) => ({ label: a.name, run: () => launch(a.id) })) },
    { id: "window", title: t("Ventana", "Window"), items: [{ label: t("Minimizar", "Minimize"), run: onWindow(minimize) }, { label: "Zoom", run: onWindow(zoom) }] },
    { id: "help", title: t("Ayuda", "Help"), items: [{ label: t("Contactar a Melissa", "Contact Melissa"), run: () => launch("contact") }] },
  ];

  return (
    <div className={`os ${on ? "on" : ""}`} inert={!on}>
      <div className="paper" style={{ backgroundImage: `url(${wallpaper})` }} />
      <div className="notch" aria-hidden />
      <MenuBar app={current?.name ?? "Finder"} menus={menus} search={() => launch("apps")} />

      <h2 className="sr">Escritorio de Melissa Solorzano, desarrolladora fullstack</h2>
      <div className="home">
        <Widgets />
        <nav className="icons" aria-label={t("Proyectos", "Projects")}>{web.map(icon)}</nav>
      </div>

      {all.filter((a) => open.includes(a.id)).map((a) => {
        const safari = isWeb(a.id);
        const lights = (
          <div className="lights">
            <button className="r" onClick={() => close(a.id)} aria-label="Cerrar" /><button className="y" onClick={minimize} aria-label="Minimizar" /><button className="g" onClick={zoom} aria-label="Agrandar" />
          </div>
        );
        return (
          <section key={a.id} className={`win ${safari ? "safari" : ""} ${a.id === "contact" ? "mailwin" : a.id === "finder" ? "finderwin" : a.id === "apps" ? "launchpad" : ""} ${instant && safari ? "instant" : ""} ${active === a.id ? "show" : ""} ${big ? "zoomed" : ""}`} inert={active !== a.id} aria-label={a.name}>
            {safari ? (
              <Safari tab={a} tabs={open.flatMap((id) => web.filter((x) => x.id === id))} favorites={web} lights={lights} go={launch} closeTab={closeTab} newTab={() => launch("apps")} back={travel(-1)} forward={travel(1)}>
                <View id={a.id} media={media} go={launch} />
              </Safari>
            ) : a.id === "apps" ? <Launchpad close={() => close("apps")} items={[...[...web, ...system].map((x) => ({ name: x.name, node: icon(x) })), { name: t("CV.pdf", "Resume.pdf"), node: resumeFile }]} />
            : a.id === "finder" ? <Finder key={finderAt} start={finderAt} lights={lights} go={launch} pdf={pdf} featured={featured} />
            : a.id === "contact" ? <Mail lights={lights} /> : a.id === "lab" ? <Lab lights={lights} initial={photo} /> : <>
              <header>{lights}<div className="title">{a.name}</div><span className="tool" /></header>
              {a.id === "trash" ? content(a) : <View id={a.id} media={media} go={launch} />}
            </>}
          </section>
        );
      })}

      <nav className="osDock" aria-label="Dock">
        {phone ? system.map(icon) : <>
          {[finder, apps, ...system].map(icon)}
          {running.length > 0 && <hr />}
          {running.map(icon)}
          <hr />
          {icon(trash)}
        </>}
      </nav>
      {/* barra de inicio de iOS: dentro de una app vuelve al inicio; en el inicio, bloquea el celular */}
      {phone && <button className="homebar" onClick={current ? minimize : exit} aria-label={current ? t("Ir al inicio", "Go home") : t("Bloquear celular", "Lock phone")} />}
    </div>
  );
}
