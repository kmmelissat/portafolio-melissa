import "./simple.css";
import { Anton, Space_Mono } from "next/font/google";
import Img from "@/components/Img";
import ZineMotion from "@/components/ZineMotion";
import { links, path, projects, toolbox, ui } from "@/lib/content";
import type { Lang } from "@/lib/content";
import { localize } from "@/lib/i18n";
import { getShot } from "@/lib/shots";
import { simpleJsonLd } from "@/lib/seo";

/* Versión rápida, como fanzine: sin 3D ni JavaScript de cliente */
const display = Anton({ weight: "400", subsets: ["latin"], variable: "--z-display" });
const mono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--z-mono" });

/* trazos a mano alzada */
const Circle = () => <svg className="zCircle" viewBox="0 0 220 110" aria-hidden><path d="M118 8C60 2 10 22 8 55c-2 36 60 50 118 46 52-4 88-22 86-50C209 20 150 4 92 12" /></svg>;
const Arrow = ({ className = "" }) => <svg className={`zArrow ${className}`} viewBox="0 0 120 80" aria-hidden><path d="M6 10c30 4 62 20 82 54M88 64l-2-26M88 64l-24-8" /></svg>;
const Under = () => <svg className="zUnder" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden><path d="M4 14c60-8 140-10 292-4M30 18c80-6 160-6 240-2" /></svg>;

export default function Simple({ lang }: { lang: Lang }) {
  const es = lang === "es";
  const cv = encodeURI(es ? "/Melissa Solorzano - CV.pdf" : "/Melissa Solorzano - Resume.pdf");
  const stack = toolbox.flatMap((g) => g.items.map((i) => i.name));
  const [propi, ...rest] = path;
  const big = propi.stats[2] ?? propi.stats[0];

  return (
    <main lang={lang} className={`zine ${display.variable} ${mono.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(simpleJsonLd(lang)).replace(/</g, "\\u003c") }} />
      <ZineMotion />
      <nav className="zNav">
        <a href={localize("/", lang)}>← {es ? "volver al cuarto 3D" : "back to the 3D room"}</a>
        <a href={localize("/simple", es ? "en" : "es")} hrefLang={es ? "en" : "es"}>{es ? "read in english" : "leer en español"}</a>
      </nav>

      {/* Portada */}
      <header className="zCover">
        <div className="zMast">
          <span>{es ? "Nº 01 · Edición fullstack" : "No. 01 · Fullstack issue"}</span>
          <span>San Salvador, SV</span>
          <span>{es ? "Gratis · Llévate uno" : "Free · Take one"}</span>
        </div>
        <img className="zLogo" src="/compu/logo.svg" alt="Melissa Solorzano" width={1001} height={323} fetchPriority="high" />
        <h1 className="zHead">
          <span>{es ? "Construyo" : "I build"}</span>
          <span className="zMark">{es ? "productos" : "web products"}</span>
          <span>{es ? "web que la" : "people"}</span>
          <span className="zPink">{es ? "gente usa." : "actually use."}</span>
          {/* para buscadores y lectores de pantalla: quién soy (al final, para no mover los :nth-child del titular) */}
          <span className="zSr">{es ? " Melissa Solorzano, desarrolladora fullstack en El Salvador." : " Melissa Solorzano, fullstack developer in El Salvador."}</span>
        </h1>
        <figure className="zMe">
          <img src="/melissa.jpg" alt={es ? "Melissa Solorzano, desarrolladora fullstack" : "Melissa Solorzano, fullstack developer"} width={360} height={450} fetchPriority="high" />
          <figcaption>{es ? "← esta soy yo" : "← that's me"}</figcaption>
        </figure>
        <p className="zDeck">{ui.subtitle[lang]} {ui.role[lang]}. {ui.place[lang]}.</p>
        <a className="zCoupon" href={cv} target="_blank" rel="noopener">
          <span className="zScissors" aria-hidden>✂</span>
          <b>{es ? "Recorta aquí:" : "Clip here:"}</b> {es ? "mi CV en PDF" : "my resume as a PDF"} ↓
        </a>
        <img className="zStamp" src="/compu/sello.svg" alt="" width={110} height={110} aria-hidden />
      </header>

      {/* Índice */}
      <section className="zToc" aria-label={es ? "Índice" : "Contents"}>
        <h2>{es ? "En este número" : "In this issue"}</h2>
        <ol>
          <li><a href="#exp"><span>{es ? "Dónde he trabajado" : "Where I've worked"}</span><i /><b>p. 02</b></a></li>
          <li><a href="#clasificados"><span>{es ? "Clasificados: proyectos" : "Classifieds: projects"}</span><i /><b>p. 03</b></a></li>
          <li><a href="#contacto"><span>{es ? "Cartas a la editora" : "Letters to the editor"}</span><i /><b>p. 04</b></a></li>
        </ol>
      </section>

      {/* Reportaje */}
      <section className="zFeature" id="exp">
        <p className="zKicker">p. 02 — {es ? "Reportaje" : "Feature"}</p>
        <h2>{es ? "Casi dos años llevando cosas a producción" : "Almost two years shipping to production"}</h2>
        <div className="zPull">
          <span className="zBig">{big.value[lang]}<Circle /></span>
          <p>{big.label[lang]}<Arrow className="zPullArrow" /></p>
        </div>
        <div className="zCols">
          {[propi, ...rest].map((p, i) => (
            <article key={p.id}>
              <h3 style={{ "--c": p.color } as React.CSSProperties}>{p.what}</h3>
              <p className="zMeta">{p.role[lang]} — {p.when[lang]}</p>
              <p className={i === 0 ? "zDrop" : ""}>{p.detail[lang]}</p>
              <ul>{p.did.slice(0, 3).map((d, j) => <li key={j}>{d[lang]}</li>)}</ul>
              <p className="zFacts">{p.stats.map((s) => `${s.value[lang]} ${s.label[lang]}`).join(" / ")}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Clasificados */}
      <section className="zClass" id="clasificados">
        <p className="zKicker">p. 03 — {es ? "Clasificados" : "Classifieds"}</p>
        <h2>{es ? "Se entregan proyectos" : "Projects, delivered"}<Under /></h2>
        <ul className="zAds">
          {projects.map((p, i) => {
            const cover = getShot(p.slug, "cover");
            const pic = cover.src && !cover.video;
            return (
              <li key={p.slug} className={`zAd ${pic ? "pic" : ""} ${i % 5 === 2 ? "inv" : ""}`}>
                <a href={localize(`/proyectos/${p.slug}`, lang)}>
                  {pic && <div className="zCut"><Img src={cover.src!} alt={`${p.name}: ${p.line[lang]}`} sizes="(max-width: 700px) 100vw, 40vw" loading="lazy" /></div>}
                  <h3>{p.name}</h3>
                  <p className="zLine">{p.line[lang]}</p>
                  {p.impact && <p className="zHot"><b>{p.impact.value[lang]}</b> {p.impact.text[lang]}</p>}
                  <p className="zSmall">{p.role[lang]}. {p.period[lang]}. {p.stack.slice(0, 4).join(", ")}.</p>
                  <span className="zMore">{es ? "leer más →" : "read more →"}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="zTools"><b>{es ? "Herramientas en el taller:" : "Tools in the workshop:"}</b> {stack.join(" • ")}</p>
      </section>

      {/* Contraportada */}
      <footer className="zBack" id="contacto">
        <p className="zKicker">p. 04 — {es ? "Cartas a la editora" : "Letters to the editor"}</p>
        <h2>{es ? <>Escríbeme <span className="zPink">una carta.</span></> : <>Send me <span className="zPink">a letter.</span></>}</h2>
        <p>{ui.contactText[lang]}</p>
        <a className="zMail" href={`mailto:${links.email}`}>{links.email}<Under /></a>
        <p className="zLinks">
          <a href={links.linkedin} target="_blank" rel="noopener">LinkedIn</a>
          <a href={links.github} target="_blank" rel="noopener">GitHub</a>
          <a href={cv} target="_blank" rel="noopener">{es ? "CV (PDF)" : "Resume (PDF)"}</a>
          <a href={localize("/", lang)}>{es ? "El cuarto 3D" : "The 3D room"}</a>
        </p>
        <p className="zColophon">{es ? "Hecho a mano en El Salvador. Impreso en ningún lado." : "Handmade in El Salvador. Printed nowhere."}</p>
      </footer>
    </main>
  );
}
