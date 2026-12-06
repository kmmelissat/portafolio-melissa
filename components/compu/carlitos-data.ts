/* Textos y datos de la ventana de Carlitos Shop. Los productos y precios salen del script de datos de prueba del repo */
type L = { es: string; en: string };
const l = (es: string, en: string): L => ({ es, en });

export const scenes = ["title", "pick", "pay", "ship", "admin", "design", "build", "end"] as const;
export type SceneId = (typeof scenes)[number];

export const copy = {
  es: {
    kicker: "ESEN · Julio 2025", tag: "Snacks del campus, hasta tu aula.", start: "Empezar",
    word: { pick: "Elige", pay: "Paga", ship: "Llega", admin: "Administra", design: "Diseño", build: "Construí", end: "Hecho de cero" } as Record<string, string>,
    sub: {
      pick: "28 productos en 8 categorías, cada una con su color.", pay: "Efectivo, tarjeta o transferencia. Sin impuestos.", ship: "Hasta tu aula, con código y seguimiento.",
      admin: "Pedidos, analítica e inventario.", design: "Mi paleta, mi tipografía, mi sistema.", build: "De la interfaz a la base de datos.", end: "Marca, interfaz, carrito, checkout, panel y backend.",
    } as Record<string, string>,
    bubble: { title: "Hola, soy Carlitos.", pick: "Todo se busca, se ordena y se filtra.", pay: "Tres formas de pago.", ship: "¡Voy corriendo!", admin: "Del otro lado, tú mandas.", design: "Cada color tiene su razón.", build: "Así se conecta todo.", end: "Gracias por pasar." } as Record<string, string>,
    names: { title: "Inicio", pick: "Elige", pay: "Paga", ship: "Llega", admin: "Administra", design: "Diseño", build: "Construí", end: "Final" } as Record<string, string>,
    prev: "Anterior", next: "Siguiente", play: "Reproducir", pause: "Pausar",
    receipt: "Tu pedido", empty: "Toca un snack.", total: "Total", delivery: "Entrega", toClass: "Al aula", pickup: "Recoger",
    pay2: "Pago", cash: "Efectivo", card: "Tarjeta", transfer: "Transferencia", place: "Confirmar", placing: "En camino…", again: "Otro pedido", add: "Agregar", remove: "Quitar",
    delivered: "ENTREGADO", visit: "Visitar la tienda", door: "AULA", done: "¡Entregado!",
  },
  en: {
    kicker: "ESEN · July 2025", tag: "Campus snacks, to your classroom.", start: "Start",
    word: { pick: "Pick", pay: "Pay", ship: "Delivered", admin: "Manage", design: "Design", build: "Built", end: "Built from scratch" } as Record<string, string>,
    sub: {
      pick: "28 products in 8 categories, each with its own color.", pay: "Cash, card or transfer. No tax.", ship: "To your classroom, with a code and tracking.",
      admin: "Orders, analytics and inventory.", design: "My palette, my type, my system.", build: "From the interface to the database.", end: "Brand, interface, cart, checkout, panel and backend.",
    } as Record<string, string>,
    bubble: { title: "Hi, I'm Carlitos.", pick: "Everything searches, sorts and filters.", pay: "Three ways to pay.", ship: "Running!", admin: "On the other side, you're in charge.", design: "Every color has a reason.", build: "This is how it all connects.", end: "Thanks for stopping by." } as Record<string, string>,
    names: { title: "Start", pick: "Pick", pay: "Pay", ship: "Delivered", admin: "Manage", design: "Design", build: "Built", end: "End" } as Record<string, string>,
    prev: "Previous", next: "Next", play: "Play", pause: "Pause",
    receipt: "Your order", empty: "Tap a snack.", total: "Total", delivery: "Delivery", toClass: "To class", pickup: "Pick up",
    pay2: "Payment", cash: "Cash", card: "Card", transfer: "Transfer", place: "Place order", placing: "On its way…", again: "Another order", add: "Add", remove: "Remove",
    delivered: "DELIVERED", visit: "Visit the shop", door: "ROOM", done: "Delivered!",
  },
};

export const catColors: Record<string, string> = { Chips: "#FF9F1C", Cookies: "#F6C945", Candy: "#FF4F7B", Chocolate: "#C77B3A", Nuts: "#2EB872", Beverages: "#3B9DF0", Crackers: "#FF6A3D", Popcorn: "#FFC83D" };
export const cats = Object.keys(catColors);

export const products = [
  { id: "dor", name: "Doritos Nacho Cheese", cat: "Chips", price: 4.99 },
  { id: "oreo", name: "Oreo Original", cat: "Cookies", price: 3.79 },
  { id: "sem", name: "Semitas de Piña", cat: "Cookies", price: 3.75 },
  { id: "sky", name: "Skittles Original", cat: "Candy", price: 1.89 },
  { id: "chu", name: "Churritos Dulces", cat: "Candy", price: 1.5 },
  { id: "tak", name: "Takis Fuego", cat: "Chips", price: 3.29 },
  { id: "coke", name: "Coca-Cola Classic", cat: "Beverages", price: 1.99 },
  { id: "hor", name: "Horchata en Polvo", cat: "Beverages", price: 2.99 },
];

export const statuses: { id: string; es: string; en: string }[] = [
  { id: "pending", es: "Pendiente", en: "Pending" },
  { id: "confirmed", es: "Confirmado", en: "Confirmed" },
  { id: "preparing", es: "Preparando", en: "Preparing" },
  { id: "ready_for_delivery", es: "Listo", en: "Ready" },
  { id: "out_for_delivery", es: "En camino", en: "Out for delivery" },
  { id: "delivered", es: "Entregado", en: "Delivered" },
];

export const facts: [string, L][] = [
  ["28", l("productos", "products")],
  ["8", l("categorías", "categories")],
  ["7", l("estados de pedido", "order statuses")],
  ["3", l("formas de pago", "payment methods")],
];

/* los colores salen de la configuración de Ant Design y de las clases Tailwind del sitio */
export const swatches: { name: L; hex: string; ink: string }[] = [
  { name: l("Naranja", "Orange"), hex: "#F97316", ink: "#09112A" },
  { name: l("Rojo", "Red"), hex: "#EF4444", ink: "#09112A" },
  { name: l("Rosa", "Pink"), hex: "#DB2777", ink: "#FFFFFF" },
  { name: l("Ámbar", "Amber"), hex: "#FEF3C7", ink: "#09112A" },
  { name: l("Tinta", "Ink"), hex: "#09112A", ink: "#FFFFFF" },
];
export const design = {
  es: { palette: "Paleta", type: "Tipografía", system: "Sistema de color", parts: "Piezas", sample: "Snacks hasta tu aula", system2: "8 categorías, 8 colores" },
  en: { palette: "Palette", type: "Typography", system: "Color system", parts: "Parts", sample: "Snacks to your classroom", system2: "8 categories, 8 colors" },
};
export const nodes: { id: string; name: L; items: string[]; note?: L }[] = [
  { id: "client", name: l("Cliente", "Client"), items: ["Next.js 15", "React 19", "TypeScript", "Tailwind", "Ant Design", "Zustand"] },
  { id: "access", name: l("Acceso", "Access"), items: ["Firebase Auth", "Google", "Middleware"], note: l("protege /admin", "guards /admin") },
  { id: "server", name: l("Servidor", "Server"), items: ["Admin SDK", "API routes"], note: l("verifica el token", "verifies the token") },
  { id: "data", name: l("Datos", "Data"), items: ["Firestore"], note: l("users · products · orders", "users · products · orders") },
  { id: "panel", name: l("Panel", "Panel"), items: ["Recharts", "CRUD", "Analytics"], note: l("productos, pedidos, clientes", "products, orders, customers") },
  { id: "deploy", name: l("Despliegue", "Deploy"), items: ["Vercel"], note: l("cada push a producción", "every push to production") },
];
