// ✏️ EDITA AQUÍ: todos tus textos y links viven en este archivo.
export const links = {
  email: "",     // ej. "tucorreo@gmail.com"
  github: "",    // ej. "https://github.com/tuusuario"
  linkedin: "",  // ej. "https://linkedin.com/in/tuusuario"
};

export type Lang = "es" | "en";
type T = Record<Lang, string>;
const t = (es: string, en: string): T => ({ es, en });

export const ui = {
  work: t("Proyectos", "Work"), about: t("Sobre mí", "About"), cv: t("Experiencia", "Experience"), contact: t("Contacto", "Contact"), home: t("Inicio", "Home"),
  build: t("Construyo", "I build"),
  role: t("Desarrolladora fullstack", "Fullstack developer"), place: t("Desde El Salvador", "From El Salvador"),
  issue: t("Edición 2026", "2026 issue"), scroll: t("Deslizá para abrir", "Scroll to open"),
  inside: t("Proyectos", "Projects"), read: t("Leer historia", "Read the story"),
  manifesto: t("Construyo productos web que la gente usa, miro los datos para entender qué pasa y vuelvo al código para mejorarlos.",
               "I build web products people use, read the data to understand what happens, and go back to the code to make them better."),
  next: t("Siguiente historia", "Next story"), visit: t("Visitar sitio", "Visit site"), did: t("Lo que hice", "What I did"), stack: t("Tecnologías", "Stack"), try: t("Probalo", "Try it"),
  demo: t("Demo ilustrativa, sin datos reales", "Illustrative demo, no real data"),
  aboutTitle: t("La persona detrás del código", "The person behind the code"),
  aboutText: t("Soy Karla Melissa Torres Solorzano. Estudio Ingeniería en Desarrollo de Software y Negocios Digitales en ESEN, y trabajo donde se cruzan el producto, el frontend y los datos.",
               "I'm Karla Melissa Torres Solorzano. I study Software Development and Digital Business Engineering at ESEN, and I work where product, frontend and data meet."),
  cvTitle: t("Trayectoria", "Track record"), print: t("Guardar como PDF", "Save as PDF"), tools: t("Herramientas", "Toolbox"),
  contactTitle: t("Escribamos la próxima historia", "Let's write the next story"),
  contactText: t("Estoy abierta a oportunidades como desarrolladora fullstack.", "I'm open to fullstack developer opportunities."),
  copy: t("Copiar mi correo", "Copy my email"), copied: t("Correo copiado", "Email copied"), soon: t("Datos de contacto próximamente", "Contact details coming soon"),
  price: t("Precio de la casa", "Home price"), down: t("Prima", "Down payment"), years: t("Plazo", "Term"), yearsUnit: t("años", "years"),
  monthly: t("Cuota estimada al mes (8% anual)", "Estimated monthly payment (8% yearly)"), newOrder: t("Nuevo pedido", "New order"), flip: t("Girar la moneda", "Flip the coin"), plant: t("Plantar hojas", "Grow leaves"),
};

export const pillars = [
  { title: t("Frontend", "Frontend"), text: t("Interfaces en Next.js, React y TypeScript: componentes, calculadoras, navegación y landing pages.", "Interfaces in Next.js, React and TypeScript: components, calculators, navigation and landing pages.") },
  { title: t("Datos de producto", "Product data"), text: t("Instrumentación de eventos, funnels, retención y dashboards en Mixpanel.", "Event instrumentation, funnels, retention and dashboards in Mixpanel.") },
  { title: t("Producto y diseño", "Product and design"), text: t("Ideas propias como Punch y Balance, desde la marca hasta la experiencia.", "My own ideas like Punch and Balance, from brand to experience.") },
];

export const projects = [
  { slug: "vogue", name: "Vogue El Salvador", short: "Dashboard", year: "2026", tone: "#E11D48", ink: "#FFF5F6",
    role: t("Líder de equipo y frontend", "Team lead and frontend"),
    line: t("Un dashboard para decidir desde arriba.", "A dashboard for decisions at the top."),
    desc: t("Propuesta para diseñar y construir un dashboard de gestión automatizado para la alta dirección de Vogue Corp El Salvador, integrado con su ERP. Un proyecto con cliente real.", "A proposal to design and build an automated management dashboard for Vogue Corp El Salvador's senior leadership, integrated with their ERP. A real client project."),
    did: [t("Lideré el equipo del proyecto.", "Led the project team."), t("Me encargué del frontend.", "Owned the frontend.")],
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Recharts", "shadcn/ui", "date-fns"] },
  { slug: "propi", name: "Propi", short: "Propi", year: "2026", tone: "#10231F", ink: "#8DFFD2",
    role: t("Fullstack Engineer", "Fullstack Engineer"),
    line: t("Buscar casa en tres países.", "House hunting across three countries."),
    desc: t("Startup proptech con un marketplace inmobiliario en El Salvador, Guatemala y Panamá.", "A proptech startup running a real estate marketplace in El Salvador, Guatemala and Panama."),
    did: [t("Calculadoras de crédito hipotecario y capacidad de compra.", "Mortgage and purchase capacity calculators."), t("Favoritos, navbar global y el mega menú de Comprar en planos.", "Favorites, global navbar and the off-plan mega menu."), t("Avances de obra, rediseño de proyectos y de la landing de Panamá.", "Construction progress, projects layout and Panama landing redesigns."), t("Analítica de producto en Mixpanel: adopción, funnels, retención y dashboards.", "Product analytics in Mixpanel: adoption, funnels, retention and dashboards.")],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GCP", "MongoDB", "BigQuery", "Cloud Functions", "Mixpanel"], url: "https://propilatam.com" },
  { slug: "punch", name: "Punch", short: "Punch", year: "2026", tone: "#FF6A2B", ink: "#170803",
    role: t("Emprendimiento propio, en equipo", "My own venture, with a team"),
    line: t("Vender por redes, con cuentas claras.", "Selling on social media, with clear books."),
    desc: t("Tienda en línea y cuentas para emprendedores que venden por redes sociales en El Salvador, con un asistente llamado Lotito. Antes se llamaba Lote.", "Online storefront and bookkeeping for people selling on social media in El Salvador, with an assistant called Lotito. Formerly Lote."),
    did: [t("Marketplace donde los productos van primero y las tiendas se intercalan.", "A marketplace where products come first and stores are woven in."), t("Páginas de tienda sin competencia a la vista, con confianza respaldada por la plataforma.", "Store pages with no competitors in sight, backed by platform trust signals.")],
    stack: ["Product", "UX", "E-commerce"] },
  { slug: "balance", name: "Balance", short: "Balance", year: "2026", tone: "#FFC2CF", ink: "#2B0A10",
    role: t("Proyecto personal", "Personal project"),
    line: t("Tus gastos, sin anotarlos.", "Your spending, without writing it down."),
    desc: t("App de finanzas personales diseñada para registrar gastos leyendo las notificaciones del banco en Gmail.", "A personal finance app designed to track expenses by reading bank notifications in Gmail."),
    did: [t("Marca minimalista con degradado de rosa a naranja.", "Minimal brand with a pink to orange gradient."), t("Landing page con una moneda 3D y efectos de movimiento.", "Landing page with a 3D coin and motion effects.")],
    stack: ["Next.js", "Gmail API", "PWA"] },
  { slug: "espino", name: "Salvemos El Espino", short: "El Espino", year: "2026", tone: "#C8F57A", ink: "#14230F",
    role: t("Diseño, desarrollo y redes", "Design, development and social media"),
    line: t("Un sitio para un movimiento.", "A website for a movement."),
    desc: t("Sitio de concientización para un movimiento ambiental en San Salvador.", "Awareness website for an environmental movement in San Salvador."),
    did: [t("Logo en SVG, grid editorial y contenido en español.", "SVG logo, editorial grid and Spanish content."), t("Manejo de redes sociales de la organización.", "Ran the organization's social media.")],
    stack: ["Next.js", "SVG", "UI design"], url: "https://salvemoselespino.vercel.app" },
];

export const path = [
  { when: t("Abril a diciembre 2026", "April to December 2026"), what: "Propi", detail: t("Fullstack Engineer. Desarrollo frontend y analítica de producto.", "Fullstack Engineer. Frontend development and product analytics.") },
  { when: t("Abril 2025 a abril 2026", "April 2025 to April 2026"), what: "Boxful", detail: t("Experiencia profesional.", "Professional experience.") },
  { when: t("En curso", "Ongoing"), what: "ESEN", detail: t("Ingeniería en Desarrollo de Software y Negocios Digitales. Beca Strachan 2026 y 2027.", "Software Development and Digital Business Engineering. Strachan scholarship 2026 and 2027.") },
];

export const tools = ["Next.js", "React", "TypeScript", "Tailwind CSS", "MongoDB", "BigQuery", "Cloud Functions", "GCP", "Mixpanel"];

export const buildWords = [t("productos", "products"), t("interfaces", "interfaces"), t("dashboards", "dashboards"), t("experiencias", "experiences")];

export const process = [t("Entender", "Understand"), t("Construir", "Build"), t("Medir", "Measure"), t("Mejorar", "Improve")];

/* Textos del rediseño */
export const home = {
  headline: t("Construyo productos web que la gente usa.", "I build web products people use."),
  seeWork: t("Ver proyectos", "See the work"),
  readCase: t("Ver el caso", "Read the case"),
  back: t("Volver a proyectos", "Back to work"),
  problem: t("Problema", "Problem"), myRole: t("Mi rol", "My role"), decisions: t("Decisiones", "Decisions"), screens: t("Pantallas", "Screens"),
  cover: t("Portada", "Cover"), screen: t("Pantalla", "Screen"),
  pending: t("Pendiente de escribir en lib/content.ts", "Still to be written in lib/content.ts"),
  permission: t("Pendiente de permiso", "Awaiting permission"),
  soon: t("Próximamente", "Coming soon"),
};

/* ✏️ Completá el problema y las decisiones de cada caso. Vacío = se muestra como pendiente. */
export const cases: Record<string, { problem: T; decisions: T[] }> = {
  vogue: { problem: t("", ""), decisions: [] },
};

/* Capturas que todavía no se pueden publicar. Quitá el nombre cuando tengas permiso. */
export const locked: string[] = ["vogue", "propi"];
