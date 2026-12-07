import Compu from "@/components/compu/Compu";
import { projects, pia, ui } from "@/lib/content";
import { stories } from "@/lib/stories";
import type { Lang } from "@/lib/content";
import { localize } from "@/lib/i18n";
import { getPortrait, getShot, getShots } from "@/lib/shots";

/* La escena de la compu. Con `slug`, abre ese proyecto en Safari (es lo que sirven las rutas /proyectos/[slug]) */
export default function Home({ slug, app, photo, lang = "es" }: { slug?: string; app?: string; photo?: string; lang?: Lang }) {
  const media = {
    projects: Object.fromEntries(projects.map((p) => [p.slug, {
      shots: getShots(p.slug),
      steps: (stories[p.slug]?.steps ?? []).map((s) => { const own = getShot(p.slug, s.shot); return own.src || !s.fallback ? own : getShot(p.slug, s.fallback); }),
    }])),
    pia: pia.screens.map((s) => getShot("pia", s.file)),
    portrait: getPortrait(),
  };
  const current = projects.find((p) => p.slug === slug);
  return (
    <>
      <Compu media={media} initial={current?.slug ?? app} photo={photo} />
      {/* Resumen en texto para buscadores y lectores de pantalla: la escena de arriba es visual */}
      <section className="sr" aria-label={current ? current.name : lang === "es" ? "Resumen del portafolio" : "Portfolio summary"}>
        {current ? (
          <>
            <h1>{current.name}: {current.line[lang]}</h1>
            <p>{current.context[lang]}</p>
            <p>{current.role[lang]} · {current.period[lang]}</p>
            <ul>{current.did.map((d, i) => <li key={i}>{d[lang]}</li>)}</ul>
            {current.decisions.length > 0 && <ul>{current.decisions.map((d, i) => <li key={i}>{d[lang]}</li>)}</ul>}
            <p>{current.stack.join(", ")}</p>
            {current.url && <a href={current.url} rel="noopener">{current.url}</a>}
            <a href={localize("/", lang)}>{lang === "es" ? "Melissa Solorzano, portafolio" : "Melissa Solorzano, portfolio"}</a>
          </>
        ) : (
          <>
            <h1>{lang === "es" ? "Melissa Solorzano, desarrolladora fullstack en El Salvador" : "Melissa Solorzano, fullstack developer in El Salvador"}</h1>
            <p>{ui.aboutText[lang]}</p>
            <p><a href={encodeURI(lang === "es" ? "/Melissa Solorzano - CV.pdf" : "/Melissa Solorzano - Resume.pdf")}>{lang === "es" ? "Descargar CV (PDF)" : "Download resume (PDF)"}</a></p>
            <h2>{lang === "es" ? "Proyectos" : "Projects"}</h2>
            <p><a href={localize("/", lang === "es" ? "en" : "es")}>{lang === "es" ? "English version" : "Versión en español"}</a></p>
            <ul>
              {projects.map((p) => (
                <li key={p.slug}>
                  <h3><a href={localize(`/proyectos/${p.slug}`, lang)}>{p.name}</a></h3>
                  <p>{p.line[lang]} {p.context[lang]} ({p.role[lang]}, {p.period[lang]})</p>
                  <p>{p.stack.join(", ")}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
