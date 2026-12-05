// ✏️ Historias por proyecto. Un proyecto sin historia usa la página de caso simple.
import type { T } from "./content";

const t = (es: string, en: string): T => ({ es, en });

export type Step = {
  id: string;
  title: T;
  text?: T;
  pending?: T;                                  // lo que falta confirmar: se ve marcado en la página
  shot: string;                                 // public/shots/<proyecto>/<shot>.jpg
  fallback?: string;                            // captura que se usa mientras falta la propia
  zoom: { x: number; y: number; scale: number }; // detalle al que se acerca, en % de la captura
};

export type Story = {
  theme: { brand: string; ink: string; bg: string; heroBg?: string; heroInk?: string };
  hero: { layout: "rise" | "side"; shot: string };
  facts: { label: T; value?: T; pending?: T }[];
  tourTitle: T;
  steps: Step[];
  moment: "punch" | "bug";
  momentTitle: T; momentText: T; momentNote: T;
  feature?: "pia";
};

export const stories: Record<string, Story> = {
  punch: {
    theme: { brand: "#FF6A2B", ink: "#170803", bg: "#150905" },
    hero: { layout: "rise", shot: "cover" },
    facts: [
      { label: t("Para quién", "For whom"), value: t("Quienes venden por redes en El Salvador", "People selling on social media in El Salvador") },
      { label: t("Cómo se hace", "How it's built"), value: t("Emprendimiento propio, en equipo", "My own venture, built with a team") },
      { label: t("Pagos", "Payments"), value: t("Solo efectivo y cuenta digital", "Cash and digital account only") },
      { label: t("Tecnologías", "Stack"), pending: t("Falta el stack de Punch", "Punch's stack is missing") },
    ],
    tourTitle: t("Cuatro piezas de un mismo negocio", "Four pieces of the same business"),
    steps: [
      { id: "tienda", title: t("Tienda en línea", "Online store"), shot: "01", zoom: { x: 50, y: 35, scale: 1.7 },
        text: t("Las páginas de tienda no muestran competencia.", "Store pages show no competitors.") },
      { id: "marketplace", title: t("Marketplace", "Marketplace"), shot: "02", zoom: { x: 30, y: 55, scale: 1.8 },
        text: t("Los productos van primero.", "Products come first.") },
      { id: "cuentas", title: t("Cuentas", "Bookkeeping"), shot: "03", zoom: { x: 65, y: 40, scale: 1.8 },
        text: t("Cuentas claras para quien vende por redes.", "Clear books for people selling on social media."),
        pending: t("Falta qué se puede hacer en Cuentas", "Missing: what you can do in Bookkeeping") },
      { id: "lotito", title: t("Asistente Lotito", "Lotito assistant"), shot: "04", zoom: { x: 75, y: 70, scale: 1.9 },
        text: t("El asistente de Punch.", "Punch's assistant."),
        pending: t("Falta en qué ayuda Lotito", "Missing: what Lotito helps with") },
    ],
    moment: "punch",
    momentTitle: t("De un post a una tienda", "From a post to a store"),
    momentText: t("Arrastrá el control y mirá cómo una publicación se ordena como tienda.", "Drag the control and watch a post turn into a store."),
    momentNote: t("Ilustración con datos ficticios", "Illustration with made-up data"),
  },
  propi: {
    theme: { brand: "#5FCB87", ink: "#08160F", bg: "#0A150F", heroBg: "#12291C", heroInk: "#F1FBF5" },
    hero: { layout: "side", shot: "cover" },
    facts: [
      { label: t("Tres países", "Three countries"), value: t("El Salvador, Guatemala y Panamá", "El Salvador, Guatemala and Panama") },
      { label: t("Tecnologías", "Stack"), value: t("Next.js, React, TypeScript, Tailwind, GCP, MongoDB, BigQuery y Mixpanel", "Next.js, React, TypeScript, Tailwind, GCP, MongoDB, BigQuery and Mixpanel") },
    ],
    tourTitle: t("Lo que construí, pantalla por pantalla", "What I built, screen by screen"),
    steps: [
      { id: "capacidad", title: t("Capacidad de compra y calculadoras", "Purchase capacity and calculators"), shot: "01", zoom: { x: 16, y: 30, scale: 1.8 },
        text: t("Calculadoras de crédito hipotecario y capacidad de compra.", "Mortgage and purchase capacity calculators.") },
      { id: "favoritos", title: t("Favoritos", "Favorites"), shot: "cover", zoom: { x: 55, y: 100, scale: 2.4 },
        text: t("Guardar propiedades como favoritas.", "Saving properties as favorites.") },
      { id: "megamenu", title: t("Navbar y mega menú de Comprar en planos", "Navbar and off-plan mega menu"), shot: "megamenu", fallback: "cover", zoom: { x: 12, y: 0, scale: 1.7 },
        text: t("La navegación del sitio y el menú para comprar en planos.", "The site navigation and the menu for buying off-plan."),
        pending: t("Falta la captura con el mega menú abierto", "Missing: a capture with the mega menu open") },
      { id: "avances", title: t("Avances de obra", "Construction progress"), shot: "avances", zoom: { x: 50, y: 40, scale: 1.6 },
        text: t("Avances de obra de los proyectos.", "Construction progress for projects."),
        pending: t("Falta la captura de Avances de obra", "Missing: construction progress capture") },
      { id: "panama", title: t("Rediseño de proyectos y landing de Panamá", "Projects redesign and Panama landing"), shot: "panama", zoom: { x: 50, y: 30, scale: 1.5 },
        text: t("Rediseño de las páginas de proyectos y de la landing de Panamá.", "Redesign of the project pages and the Panama landing page."),
        pending: t("Falta la captura del rediseño", "Missing: redesign capture") },
      { id: "mixpanel", title: t("Analítica en Mixpanel", "Analytics in Mixpanel"), shot: "mixpanel", zoom: { x: 50, y: 40, scale: 1.6 },
        text: t("Instrumentación de eventos, funnels, retención y dashboards.", "Event instrumentation, funnels, retention and dashboards."),
        pending: t("Falta la captura de Mixpanel", "Missing: Mixpanel capture") },
    ],
    moment: "bug",
    momentTitle: t("El bug", "The bug"),
    momentText: t("Corregí un cálculo hipotecario que se aplicaba sobre la prima y no sobre el monto del préstamo.", "I fixed a mortgage calculation that was applied to the down payment instead of the loan amount."),
    momentNote: t("Ejemplo ilustrativo: precio, prima y porcentaje inventados", "Illustrative example: made-up price, down payment and rate"),
    feature: "pia",
  },
};

export const storyUi = {
  formerly: t("Antes Lote", "Formerly Lote"), pending: t("Pendiente", "Pending"), illustrative: t("Ilustración con datos ficticios", "Illustration with made-up data"),
  next: t("Siguiente proyecto", "Next project"),
  post: t("Publicación", "Post"), store: t("Tienda", "Store"),
  user: t("tienda.ejemplo", "sample.store"), product: t("Bolso tejido", "Woven bag"),
  caption: t("Nuevos bolsos. Escribinos por mensaje.", "New bags. Send us a message."),
  ask1: t("¿precio?", "price?"), ask2: t("¿cómo pago?", "how do I pay?"), ask3: t("¿todavía hay?", "still available?"),
  pay: t("Forma de pago", "Payment method"), cash: t("Efectivo", "Cash"), digital: t("Cuenta digital", "Digital account"), order: t("Pedir", "Order"),
  before: t("Antes", "Before"), after: t("Después", "After"), price: t("Precio de la casa", "Home price"), down: t("Prima", "Down payment"), loan: t("Préstamo", "Loan"),
  rate: t("Cargo de ejemplo", "Sample charge"), applied: t("se aplica sobre", "applied to"), onDown: t("la prima", "the down payment"), onLoan: t("el monto del préstamo", "the loan amount"),
  wrong: t("Base equivocada", "Wrong base"), right: t("Base correcta", "Correct base"), downSlider: t("Mover la prima", "Change the down payment"),
  piaOpen: t("Ver el sub-caso", "Open the sub-case"), piaDemo: t("Falta elegir el archivo del demo", "Missing: which demo file to use"), piaRole: t("Falta tu rol en Pia", "Missing: my role in Pia"),
};
