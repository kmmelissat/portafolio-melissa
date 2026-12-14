"use client";
/* Sobre mí como la app Mensajes: Meli escribe en vivo y quien visita responde con las sugerencias */
import { useEffect, useRef, useState } from "react";
import { useLang } from "../Providers";
import { links } from "@/lib/content";
import type { Shot } from "@/lib/shots";
import "./sobre.css";
import { track } from "@/lib/track";
import Img from "@/components/Img";

type Ask = [string, string[]];
type Group = [string, Ask[]];

/* ✏️ EDITA AQUÍ las conversaciones. "foto" manda tu retrato. */
const copy: Record<"es" | "en", { type: string; online: string; card: string; close: string; again: string; facts: [string, string][]; intro: string[]; groups: Group[] }> = {
  es: {
    type: "iMessage", online: "Desde El Salvador", card: "Ver contacto", close: "Cerrar", again: "Empezar de nuevo",
    facts: [["Rol", "Desarrolladora fullstack"], ["Estudia", "Software y Negocios Digitales, ESEN"], ["Beca", "Strachan"]],
    intro: ["Hola, soy Melissa Solorzano.", "foto", "Gracias por visitar mi portafolio. ¿Qué te gustaría saber?"],
    groups: [
      ["Sobre mí", [
        ["¿Quién eres?", ["Soy Melissa, desarrolladora fullstack de El Salvador.", "Llevo casi dos años llevando productos a producción en proptech y logística, y me muevo entre el desarrollo, la analítica de producto y el liderazgo de equipo."]],
        ["¿Qué estás estudiando?", ["Estoy en mi último año de Ingeniería en Desarrollo de Software y Negocios Digitales en ESEN, con beca Strachan.", "Tengo un CUM de 9.1 y he estado en el Cuadro de Honor en todos los ciclos desde 2023."]],
        ["¿Qué es lo que más te apasiona de tu carrera?", ["Poder unir tecnología y negocio.", "Me gusta entender el problema, pensar en la persona que lo vive, construir una solución y después revisar si de verdad funcionó."]],
        ["¿Qué haces además de estudiar y programar?", ["Participo en Modelo de Naciones Unidas y en la Sociedad de Alumnos Emprendedores de ESEN.", "Son espacios que me conectan con la comunicación, el trabajo en equipo y el emprendimiento."]],
      ]],
      ["Trabajo", [
        ["¿A qué te dedicas?", ["Soy desarrolladora fullstack.", "Trabajo sobre todo con React, Next.js, TypeScript y Node.js, desde la base de datos y las APIs hasta la interfaz.", "También uso datos y pruebas A/B para validar mejoras."]],
        ["¿Dónde has trabajado?", ["En Boxful trabajé en una plataforma logística en producción, con panel administrativo, aplicación web, API y sincronización con tiendas Shopify.", "En Propi trabajo en un marketplace inmobiliario con más de 30,000 visitantes mensuales: a tiempo completo de abril a diciembre de 2026 y, desde enero de 2027, como freelance por proyecto."]],
        ["¿Qué impacto has tenido?", ["En Propi rediseñé la página de detalle de propiedades y contribuí a subir la interacción con el mapa de 10% a 32%.", "Desarrollé de punta a punta las búsquedas guardadas y recientes, favoritos y listas compartidas.", "Y creé un simulador financiero usado por más de 6,500 personas en cuatro meses."]],
        ["¿De qué proyecto estás más orgullosa?", ["Del dashboard de gestión para Vogue Corp El Salvador, un cliente real.", "Lideré el equipo y construí el frontend de vistas pensadas para que la alta dirección siga las métricas clave del negocio."]],
        ["¿Tienes proyectos propios?", ["Sí, Punch: una app de tienda en línea y cuentas para quienes venden por redes sociales, que está en beta.", "Partió de entrevistas a cinco pequeños negocios e incluye un asistente con IA que registra acciones a partir de mensajes."]],
        ["¿Con qué tecnologías trabajas?", ["En frontend, React, Next.js, TypeScript y Tailwind.", "En backend y datos, Node.js, NestJS, FastAPI, SQL y MongoDB.", "En nube y analítica, Google Cloud, BigQuery, Mixpanel y Power BI. Y para diseño, Figma."]],
      ]],
      ["Cómo trabajo", [
        ["¿Cómo empiezas un proyecto?", ["Con preguntas.", "Prefiero entender quién lo va a usar y qué problema resuelve antes de escribir código.", "Aclarar al inicio evita construir algo que nadie necesitaba."]],
        ["¿Cómo trabajas en equipo?", ["Directa y colaborativa.", "Me gusta construir con otros, compartir avances, recibir feedback e iterar.", "Cuando me toca liderar, busco que el equipo tenga claro hacia dónde vamos."]],
        ["¿Y si no estás de acuerdo?", ["Lo digo con claridad y lo conversamos.", "Si hay una forma más simple de resolver algo, la propongo, y también escucho si hay algo que no estoy viendo."]],
        ["¿Qué aportas a un producto?", ["Una mirada que conecta código, diseño y negocio.", "No me quedo solo en que funcione: también me importa que sea claro para quien lo usa y que aporte un resultado."]],
      ]],
      ["Lo que sigue", [
        ["¿Qué significa para ti ser mujer en STEM?", ["Aportar desde quien soy, sin tener que encajar en un molde.", "Y ojalá que más niñas y mujeres se vean en estos espacios y se animen a entrar."]],
        ["¿Qué buscas profesionalmente?", ["Un equipo donde pueda construir producto, aportar lo que ya sé y seguir creciendo.", "Ya sea en desarrollo fullstack, frontend, analítica de producto o Business Intelligence."]],
        ["¿Qué idiomas hablas?", ["Español e inglés, ambos a nivel C2."]],
        ["¿Cómo te contacto?", ["Puedes escribirme desde la app de Contacto o por LinkedIn.", "Con gusto coordinamos una conversación."]],
      ]],
    ],
  },
  en: {
    type: "iMessage", online: "From El Salvador", card: "View contact", close: "Close", again: "Start over",
    facts: [["Role", "Fullstack developer"], ["Studies", "Software and Digital Business, ESEN"], ["Scholarship", "Strachan"]],
    intro: ["Hello, I'm Melissa Solorzano.", "foto", "Thank you for visiting my portfolio. What would you like to know?"],
    groups: [
      ["About me", [
        ["Who are you?", ["I'm Melissa, a fullstack developer from El Salvador.", "I've spent almost two years shipping products to production in proptech and logistics, moving between development, product analytics and team leadership."]],
        ["What are you studying?", ["I'm in my final year of Software Development and Digital Business Engineering at ESEN, on a Strachan scholarship.", "My GPA (CUM) is 9.1 and I've made the Honor Roll every term since 2023."]],
        ["What do you love most about your field?", ["Bringing technology and business together.", "I like understanding the problem, thinking about the person living it, building a solution and then checking whether it really worked."]],
        ["What do you do besides studying and coding?", ["I take part in Model United Nations and in ESEN's Student Entrepreneurs Society.", "They connect me with communication, teamwork and entrepreneurship."]],
      ]],
      ["Work", [
        ["What do you do?", ["I'm a fullstack developer.", "I mostly work with React, Next.js, TypeScript and Node.js, from the database and APIs to the interface.", "I also use data and A/B tests to validate improvements."]],
        ["Where have you worked?", ["At Boxful I worked on a logistics platform in production, with an admin panel, web app, API and Shopify store syncing.", "At Propi I work on a real estate marketplace with over 30,000 monthly visitors: full time from April to December 2026 and, from January 2027, on a project-based freelance contract."]],
        ["What impact have you had?", ["At Propi I redesigned the property detail page and helped raise map interaction from 10% to 32%.", "I built saved and recent searches, favorites and shared lists end to end.", "And I created a financial simulator used by more than 6,500 people in four months."]],
        ["Which project are you proudest of?", ["The management dashboard for Vogue Corp El Salvador, a real client.", "I led the team and built the frontend for views designed so senior leadership can follow key business metrics."]],
        ["Do you have projects of your own?", ["Yes, Punch: an online store and bookkeeping app for people selling on social media, currently in beta.", "It started from interviews with five small businesses and includes an AI assistant that logs actions from messages."]],
        ["What technologies do you use?", ["On the frontend, React, Next.js, TypeScript and Tailwind.", "On backend and data, Node.js, NestJS, FastAPI, SQL and MongoDB.", "For cloud and analytics, Google Cloud, BigQuery, Mixpanel and Power BI. And Figma for design."]],
      ]],
      ["How I work", [
        ["How do you start a project?", ["By asking.", "I'd rather understand who will use it and what problem it solves before writing code.", "Clearing that up early avoids building something nobody needed."]],
        ["What are you like on a team?", ["Direct and collaborative.", "I like building with others, sharing progress, getting feedback and iterating.", "When I lead, I make sure the team knows where we're heading."]],
        ["And if you disagree?", ["I say it clearly and we talk it through.", "If there's a simpler way to solve something I'll propose it, and I also listen in case I'm missing something."]],
        ["What do you bring to a product?", ["A view that connects code, design and business.", "I don't stop at making it work: I also care that it's clear to whoever uses it and delivers a result."]],
      ]],
      ["What's next", [
        ["What does being a woman in STEM mean to you?", ["Contributing as who I am, without having to fit a mold.", "And I hope more girls and women see themselves in these spaces and decide to join."]],
        ["What are you looking for?", ["A team where I can build product, contribute what I know and keep growing.", "Whether in fullstack development, frontend, product analytics or Business Intelligence."]],
        ["What languages do you speak?", ["Spanish and English, both at C2 level."]],
        ["How can I contact you?", ["Write to me from the Contact app or on LinkedIn.", "I'd be glad to set up a conversation."]],
      ]],
    ],
  },
};

type Msg = { me: boolean; text: string }; // me = quien visita

/* conversaciones de relleno para la barra lateral: son de adorno, no se abren */
const mocks = {
  es: [["Equipo de producto", "Subí los cambios para revisión", "11:48", "#7a8cff"], ["Diseño", "Comparto la nueva propuesta", "10:15", "#c99262"], ["Desarrollo", "El despliegue quedó listo", "ayer", "#52c48a"], ["Universidad", "Entrega del proyecto confirmada", "ayer", "#8e8e93"], ["QA", "Pruebas aprobadas", "lunes", "#9b7bea"]],
  en: [["Product team", "Pushed the changes for review", "11:48", "#7a8cff"], ["Design", "Sharing the new proposal", "10:15", "#c99262"], ["Engineering", "The deployment is ready", "yesterday", "#52c48a"], ["University", "Project submission confirmed", "yesterday", "#8e8e93"], ["QA", "All tests passed", "Monday", "#9b7bea"]],
};

export default function Sobre({ portrait }: { portrait: Shot }) {
  const { lang } = useLang();
  const c = copy[lang];
  const [log, setLog] = useState<Msg[]>([]);
  const [pending, setPending] = useState<string[]>(c.intro);
  const [asked, setAsked] = useState<string[]>([]);
  const [card, setCard] = useState(false);
  const [tab, setTab] = useState(0);
  const feed = useRef<HTMLDivElement>(null);

  const restart = () => { setLog([]); setPending(c.intro); setAsked([]); setTab(0); };
  const shown = useRef(lang);
  useEffect(() => { if (shown.current !== lang) { shown.current = lang; restart(); } }, [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  // Meli "escribe": cada mensaje en cola llega después de un rato según su largo
  useEffect(() => {
    if (!pending.length) return;
    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500 + Math.min(900, pending[0].length * 22);
    const t = setTimeout(() => { setLog((l) => [...l, { me: false, text: pending[0] }]); setPending((q) => q.slice(1)); }, wait);
    return () => clearTimeout(t);
  }, [pending]);

  useEffect(() => { feed.current!.scrollTo({ top: feed.current!.scrollHeight, behavior: "smooth" }); }, [log.length, pending.length]);

  const ask = ([q, answers]: Ask) => { track("pregunta", { q, idioma: lang }); setAsked((a) => [...a, q]); setLog((l) => [...l, { me: true, text: q }]); setPending(answers); };
  // solo se ofrecen las preguntas sin responder; al terminar una categoría se pasa a la siguiente con pendientes
  const open = c.groups.map(([name, asks], i) => ({ i, name, left: asks.filter(([q]) => !asked.includes(q)) })).filter((g) => g.left.length);
  const group = open.find((g) => g.i >= tab) ?? open[0];
  const say = (text: string) => { const [before, after] = text.split("LinkedIn"); return after === undefined || !links.linkedin ? text : <>{before}<a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>{after}</>; };

  return (
    <div className="pv imsg">
      <aside aria-hidden>
        <span className="iSearch">⌕ {lang === "es" ? "Buscar" : "Search"}</span>
        <div className="iRow on"><span className="iFace">{portrait.src && <Img src={portrait.src} alt="" />}</span><span><strong>Melissa</strong><small>{log.filter((m) => m.text !== "foto").at(-1)?.text ?? c.intro[0]}</small></span></div>
        {mocks[lang].map(([name, text, when, color]) => <div className="iRow" key={name}><span className="iFace" style={{ background: color }}>{name[0]}</span><span><strong>{name}<em>{when}</em></strong><small>{text}</small></span></div>)}
      </aside>

      <div className="iMain">
        <button className="iTop" onClick={() => { track("tarjeta-meli"); setCard(true); }} aria-label={c.card}><span className="iFace">{portrait.src && <Img src={portrait.src} alt="" />}</span><span>Melissa ›</span></button>
        <div className="iFeed" ref={feed} aria-live="polite">
          <small>{c.type} · {c.online}</small>
          {log.map((m, i) => m.text === "foto" && portrait.src
            ? <button key={i} className="iPhoto" onClick={() => setCard(true)} aria-label={c.card}><Img src={portrait.src} alt="Melissa Solorzano" onLoad={() => feed.current!.scrollTo({ top: feed.current!.scrollHeight })} /></button>
            : <p key={i} className={`${m.me ? "me" : ""} ${log[i + 1]?.me === m.me ? "" : "tail"}`}>{m.me ? m.text : say(m.text)}</p>)}
          {pending.length > 0 && <p className="iDots tail" aria-label="…"><i /><i /><i /></p>}
        </div>
        <div className="iBar">
          {group ? <>
            <div className="iTabs" role="group">{open.map((g) => <button key={g.name} aria-pressed={g.i === group.i} onClick={() => setTab(g.i)}>{g.name}</button>)}</div>
            {!pending.length && group.left.slice(0, 3).map((a) => <button key={a[0]} onClick={() => ask(a)}>{a[0]}</button>)}
          </> : !pending.length && <button onClick={restart}>{c.again}</button>}
          <span aria-hidden>{c.type}</span>
        </div>
      </div>

      {card && <div className="iCard" role="dialog" aria-label={c.card}>
        {portrait.src && <figure><Img src={portrait.src} alt="Melissa Solorzano" /></figure>}
        <div>
          <h2>Melissa Solorzano</h2><p>{c.online}</p>
          <ul>{c.facts.map(([k, v]) => <li key={k}><small>{k}</small>{v}</li>)}</ul>
          <button onClick={() => setCard(false)} autoFocus>{c.close}</button>
        </div>
      </div>}
    </div>
  );
}
