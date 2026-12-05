// ✏️ EDITA AQUÍ: todos tus textos y links viven en este archivo.
export const links = {
  email: "",     // ej. "tucorreo@gmail.com"
  github: "",    // ej. "https://github.com/tuusuario"
  linkedin: "",  // ej. "https://linkedin.com/in/tuusuario"
};

export type Lang = "es" | "en";
export type T = Record<Lang, string>;
const t = (es: string, en: string): T => ({ es, en });
const same = (s: string): T => t(s, s);

export const ui = {
  home: t("Inicio", "Home"), work: t("Proyectos", "Work"), about: t("Sobre mí", "About"), cv: t("Experiencia", "Experience"), contact: t("Contacto", "Contact"), menu: t("Menú", "Menu"),
  role: t("Desarrolladora fullstack", "Fullstack developer"), place: t("Desde El Salvador", "From El Salvador"),
  headline: t("Construyo productos web que la gente usa.", "I build web products people use."),
  subtitle: t("Soy Melissa. Hago la interfaz, miro los datos y la mejoro.", "I'm Melissa. I build the interface, read the data and improve it."),
  seeWork: t("Ver proyectos", "See the work"), readCase: t("Ver el caso", "Read the case"), back: t("Volver a proyectos", "Back to work"), next: t("Siguiente proyecto", "Next project"),
  context: t("Contexto", "Context"), myRole: t("Mi rol", "My role"), did: t("Lo que hice", "What I did"), detail: t("Detalle", "A detail"), decisions: t("Decisiones", "Decisions"), screens: t("Pantallas", "Screens"),
  stack: t("Tecnologías", "Stack"), visit: t("Visitar sitio", "Visit site"), cover: t("Portada", "Cover"), screen: t("Pantalla", "Screen"),
  aboutTitle: t("Sobre mí", "About me"),
  aboutText: t("Soy Karla Melissa Torres Solorzano. Estudio Ingeniería en Desarrollo de Software y Negocios Digitales en ESEN, con beca Strachan. Me muevo entre frontend, producto y datos.",
               "I'm Karla Melissa Torres Solorzano. I study Software Development and Digital Business Engineering at ESEN on a Strachan scholarship. I move between frontend, product and data."),
  cvTitle: t("Experiencia", "Experience"), print: t("Guardar como PDF", "Save as PDF"), tools: t("Herramientas", "Toolbox"),
  contactTitle: t("Escribamos la próxima historia", "Let's write the next story"),
  contactText: t("Estoy abierta a oportunidades como desarrolladora fullstack.", "I'm open to fullstack developer opportunities."),
  email: t("Correo", "Email"), copy: t("Copiar", "Copy"), copied: t("Copiado", "Copied"), soon: t("Próximamente", "Coming soon"),
  footerHint: t("Tocá la superficie.", "Touch the surface."),
  notFound: t("Esta página no existe.", "This page doesn't exist."),
};

export const pillars = [
  { title: t("Frontend", "Frontend"), text: t("Interfaces en Next.js, React y TypeScript: componentes, calculadoras, navegación y landing pages.", "Interfaces in Next.js, React and TypeScript: components, calculators, navigation and landing pages.") },
  { title: t("Datos de producto", "Product data"), text: t("Instrumentación de eventos, funnels, retención y dashboards en Mixpanel.", "Event instrumentation, funnels, retention and dashboards in Mixpanel.") },
  { title: t("Producto y diseño", "Product and design"), text: t("Ideas propias como Punch y bloomé, desde la marca hasta la experiencia.", "My own ideas like Punch and bloomé, from brand to experience.") },
];

export type Project = {
  slug: string; name: string; role: T; period: T; line: T; context: T;
  did: T[]; detail?: T; decisions: T[]; stack: string[]; url?: string;
};

/* El orden de esta lista es el orden en el sitio */
export const projects: Project[] = [
  { slug: "propi", name: "Propi", role: same("Fullstack Engineer"), period: t("Abril a diciembre 2026", "April to December 2026"),
    line: t("Buscar casa en tres países.", "House hunting across three countries."),
    context: t("Marketplace inmobiliario en El Salvador, Guatemala y Panamá.", "A real estate marketplace in El Salvador, Guatemala and Panama."),
    did: [t("Calculadoras de crédito hipotecario y capacidad de compra.", "Mortgage and purchase capacity calculators."), t("Favoritos.", "Favorites."),
      t("Navbar y mega menú de Comprar en planos.", "Navbar and the off-plan buying mega menu."), t("Avances de obra.", "Construction progress updates."),
      t("Rediseño de proyectos y de la landing de Panamá.", "Redesign of the projects and the Panama landing page."), t("Analítica en Mixpanel.", "Analytics in Mixpanel.")],
    decisions: [], stack: ["Next.js", "React", "TypeScript", "Tailwind", "NestJS", "PostgreSQL", "MongoDB", "Redis", "GCP", "BigQuery", "Mixpanel"], url: "https://propilatam.com" },
  { slug: "vogue", name: "Vogue El Salvador", role: t("Líder de equipo y frontend", "Team lead and frontend"), period: same("2026"),
    line: t("Un dashboard para decidir desde arriba.", "A dashboard for decisions at the top."),
    context: t("Propuesta de dashboard de gestión automatizado para la alta dirección, integrado con su ERP.", "A proposal for an automated management dashboard for senior leadership, integrated with their ERP."),
    did: [t("Lideré el equipo del proyecto.", "Led the project team."), t("Me encargué del frontend.", "Owned the frontend.")],
    decisions: [], stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind 4", "Recharts", "shadcn/ui"] },
  { slug: "punch", name: "Punch", role: t("Emprendimiento propio, en equipo", "My own venture, with a team"), period: same("2026"),
    line: t("Vender por redes, con cuentas claras.", "Selling on social media, with clear books."),
    context: t("Nació como proyecto de una materia y hoy es una aplicación completa en construcción: tienda en línea y cuentas para quienes venden por redes en El Salvador.", "It started as a class project and is now a full application under construction: online store and bookkeeping for people selling on social media in El Salvador."),
    did: [], decisions: [t("En el marketplace los productos van primero.", "In the marketplace, products come first."), t("Las páginas de tienda no muestran competencia.", "Store pages show no competitors.")],
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind 4", "Supabase", "OpenAI", "WhatsApp Cloud API", "Vitest"], url: "https://punch-pink.vercel.app" },
  { slug: "bloome", name: "bloomé", role: t("Proyecto personal", "Personal project"), period: same("2026"),
    line: t("No la encontré, así que la estoy haciendo.", "I couldn't find it, so I'm building it."),
    context: t("Buscaba una app de finanzas y no encontraba nada que me sirviera. Así que empecé a prototipar y a construir la mía, con conexiones y todo.", "I was looking for a finance app and couldn't find anything that worked for me. So I started prototyping and building my own, connections and all."),
    did: [t("El backend.", "The backend."), t("Diseños de demo.", "Demo designs.")],
    detail: t("Todavía está en construcción: por ahora tengo el backend y los diseños de demo.", "Still a work in progress: for now I have the backend and the demo designs."),
    decisions: [], stack: ["Product", "UI design", "Backend"], url: "https://bloome-beta.vercel.app" },
  { slug: "sourceai", name: "SourceAI", role: t("Proyecto", "Project"), period: same("2026"),
    line: t("Un chat conectado a n8n.", "A chat wired to n8n."),
    context: t("Asistente de IA para consultar código, documentación y procesos: interfaz en Next.js y respuestas orquestadas en n8n.", "An AI assistant for code, documentation and processes: a Next.js interface with answers orchestrated in n8n."),
    did: [], decisions: [], stack: ["n8n", "Next.js", "React", "TypeScript", "Tailwind", "GSAP"], url: "https://sourceai-red.vercel.app" },
  { slug: "espino", name: "Salvemos El Espino", role: t("Diseño, desarrollo y redes", "Design, development and social media"), period: same("2026"),
    line: t("Un sitio para un movimiento.", "A website for a movement."),
    context: t("Sitio de concientización ambiental en San Salvador: logo SVG, grid editorial, contenido y redes.", "An environmental awareness website in San Salvador: SVG logo, editorial grid, content and social media."),
    did: [], decisions: [], stack: ["Next.js", "SVG", "UI design"], url: "https://salvemoselespino.vercel.app" },
];

export const path = [
  { when: t("Abril a diciembre 2026", "April to December 2026"), what: "Propi", detail: t("Fullstack Engineer. Desarrollo frontend y analítica de producto.", "Fullstack Engineer. Frontend development and product analytics.") },
  { when: t("Abril 2025 a abril 2026", "April 2025 to April 2026"), what: "Boxful", detail: t("Experiencia profesional.", "Professional experience.") },
  { when: t("En curso", "Ongoing"), what: "ESEN", detail: t("Ingeniería en Desarrollo de Software y Negocios Digitales. Beca Strachan 2026 y 2027.", "Software Development and Digital Business Engineering. Strachan scholarship 2026 and 2027.") },
];

export const tools = ["Next.js", "React", "TypeScript", "Tailwind CSS", "MongoDB", "BigQuery", "Cloud Functions", "GCP", "Mixpanel"];

/* Sub-caso destacado dentro de Propi */
export const pia = {
  name: "Pia",
  line: t("Un solo lugar para las desarrolladoras.", "One place for real estate developers."),
  context: t("App de Propi para desarrolladoras inmobiliarias.", "A Propi app for real estate developers."),
  modules: [t("Inicio", "Home"), t("Proyectos y unidades", "Projects and units"), same("CRM"), t("Cotizaciones", "Quotes"), t("Cumplimiento", "Compliance"),
    t("Contratos", "Contracts"), t("Pagos", "Payments"), t("Asesorías", "Advisory sessions"), same("Marketing"), t("Asistente Pia", "Pia assistant")],
  role: same("Fullstack Developer"),
  /* capturas en public/shots/pia/, en este orden */
  screens: [
    { file: "cover", label: t("Inicio", "Home") }, { file: "01", label: t("Proyectos", "Projects") }, { file: "02", label: t("Cumplimiento", "Compliance") },
    { file: "03", label: t("Cotizaciones", "Quotes") }, { file: "04", label: t("Asesorías", "Advisory sessions") }, { file: "05", label: t("Contratos", "Contracts") },
  ],
};

export const piaUi = {
  featured: t("Sub-caso destacado", "Featured sub-case"), modules: t("Módulos", "Modules"),
  sample: t("Capturas de Pia con datos de ejemplo.", "Pia screens with sample data."), back: t("Volver a Propi", "Back to Propi"),
};
