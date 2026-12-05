// ✏️ Historias por proyecto. Un proyecto sin historia usa la página de caso simple.
import type { T } from "./content";

const t = (es: string, en: string): T => ({ es, en });

export type Step = {
  id: string;
  title: T;
  text?: T;
  pending?: T;                                  // lo que falta confirmar: se ve marcado en la página
  shot: string;                                 // public/shots/<proyecto>/<shot>.jpg
  zoom: { x: number; y: number; scale: number }; // detalle al que se acerca, en % de la captura
};

export type Story = {
  theme: { brand: string; ink: string; bg: string };
  hero: { layout: "rise" | "side"; shot: string };
  facts: { label: T; value?: T; pending?: T }[];
  tourTitle: T;
  steps: Step[];
  moment: "punch";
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
  },
};

export const storyUi = {
  formerly: t("Antes Lote", "Formerly Lote"), pending: t("Pendiente", "Pending"), illustrative: t("Ilustración con datos ficticios", "Illustration with made-up data"),
  next: t("Siguiente proyecto", "Next project"),
  momentTitle: t("De un post a una tienda", "From a post to a store"),
  momentText: t("Arrastrá el control y mirá cómo una publicación se ordena como tienda.", "Drag the control and watch a post turn into a store."),
  post: t("Publicación", "Post"), store: t("Tienda", "Store"),
  user: t("tienda.ejemplo", "sample.store"), product: t("Bolso tejido", "Woven bag"),
  caption: t("Nuevos bolsos. Escribinos por mensaje.", "New bags. Send us a message."),
  ask1: t("¿precio?", "price?"), ask2: t("¿cómo pago?", "how do I pay?"), ask3: t("¿todavía hay?", "still available?"),
  pay: t("Forma de pago", "Payment method"), cash: t("Efectivo", "Cash"), digital: t("Cuenta digital", "Digital account"), order: t("Pedir", "Order"),
};
