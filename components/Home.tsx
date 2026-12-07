import Compu from "@/components/compu/Compu";
import { projects, pia, ui } from "@/lib/content";
import { stories } from "@/lib/stories";
import { getPortrait, getShot, getShots } from "@/lib/shots";

/* La escena de la compu. Con `slug`, abre ese proyecto en Safari (es lo que sirven las rutas /proyectos/[slug]) */
export default function Home({ slug, app, photo }: { slug?: string; app?: string; photo?: string }) {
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
      <section className="sr" aria-label={current ? current.name : "Resumen del portafolio"}>
        {current ? (
          <>
            <h2>{current.name}: {current.line.es}</h2>
            <p>{current.context.es}</p>
            <p>{current.role.es} · {current.period.es}</p>
            <ul>{current.did.map((d, i) => <li key={i}>{d.es}</li>)}</ul>
            {current.decisions.length > 0 && <ul>{current.decisions.map((d, i) => <li key={i}>{d.es}</li>)}</ul>}
            <p>{current.stack.join(", ")}</p>
            {current.url && <a href={current.url} rel="noopener">{current.url}</a>}
            <a href="/">Melissa Torres, portafolio</a>
          </>
        ) : (
          <>
            <h2>Melissa Torres, desarrolladora fullstack en El Salvador</h2>
            <p>{ui.aboutText.es}</p>
            <p>{ui.aboutText.en}</p>
            <h2>Proyectos</h2>
            <ul>
              {projects.map((p) => (
                <li key={p.slug}>
                  <h3><a href={`/proyectos/${p.slug}`}>{p.name}</a></h3>
                  <p>{p.line.es} {p.context.es} ({p.role.es}, {p.period.es})</p>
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
