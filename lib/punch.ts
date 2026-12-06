// Todo lo que Punch hace hoy, según docs/FEATURES.md de su repositorio.
import type { T } from "./content";
const t = (es: string, en: string): T => ({ es, en });

export const features: { area: T; items: T[] }[] = [
  { area: t("Productos", "Products"), items: [t("Crear desde una foto, con IA", "Create from a photo, with AI"), t("Variantes con stock, precio y costo", "Variants with stock, price and cost"), t("Costo real y ganancia con margen", "True cost, profit and margin"), t("Galería de fotos y carga por lote", "Photo gallery and batch upload"), t("Importar de CSV o Google Sheets", "Import from CSV or Google Sheets"), t("Texto para el post y sticker VENDIDO", "Post caption and SOLD sticker")] },
  { area: t("Vender y cobrar", "Sell and collect"), items: [t("Apartar sin prometer dos veces", "Reserve without double booking"), t("Pagos completos, abonos y fiado", "Full, partial and credit payments"), t("Comprobante leído con IA", "AI reads the payment receipt"), t("Ofertas con fechas, packs y 2x1", "Scheduled deals, bundles and two for one"), t("Caja y código de barras", "Cash register and barcodes")] },
  { area: t("Envíos", "Shipping"), items: [t("Tarifa por departamento y zonas", "Rates by region and delivery zones"), t("Guía de la paquetera", "Courier tracking number"), t("Seguimiento público del pedido", "Public order tracking")] },
  { area: t("Dinero", "Money"), items: [t("Balance con activos y pasivos", "Balance sheet with assets and liabilities"), t("Movimientos y gastos fijos", "Ledger and recurring expenses"), t("Varias cuentas y tarjetas (por probar)", "Multiple accounts and cards (to be tested)"), t("Deudas con cuotas y abonos", "Debts with installments")] },
  { area: t("Tienda y equipo", "Store and team"), items: [t("Tienda en línea con enlace propio", "Online store with its own link"), t("Carrito, compra y apartado", "Cart, checkout and reservations"), t("Clientes con historial y saldo", "Customers with history and balance"), t("Equipo con cuatro roles", "Team with four roles"), t("Reseñas moderadas", "Moderated reviews"), t("Exportar a CSV", "CSV export")] },
  { area: t("Marketplace", "Marketplace"), items: [t("Rubros, filtros y autocompletado", "Categories, filters and autocomplete"), t("Destacados y tienda del momento", "Featured products and store of the moment"), t("Mis pedidos", "My orders")] },
];

export const chat: [T, "me" | "punch"][] = [
  [t("apartá la chaqueta para Ana", "reserve the jacket for Ana"), "me"],
  [t("ya pagó", "she paid"), "me"],
  [t("gasté $5 en bolsas", "I spent $5 on bags"), "me"],
  [t("¿cuánto gané esta semana?", "how much did I make this week?"), "me"],
  [t("¿quién me debe?", "who owes me?"), "me"],
  [t("Todo se puede deshacer. Los montos los calcula el código, nunca la IA.", "Everything can be undone. Code calculates the amounts, never the AI."), "punch"],
];

export const road: { state: "done" | "now" | "next"; title: T; text: T }[] = [
  { state: "done", title: t("La materia", "The class"), text: t("La idea nació en Diseño de Productos y Servicios.", "The idea was born in Product and Service Design.") },
  { state: "now", title: t("La aplicación", "The app"), text: t("Una aplicación completa en construcción y en pruebas.", "A full application, being built and tested.") },
  { state: "next", title: t("Pagos en línea", "Online payments"), text: t("Conectar el cobro con tarjeta.", "Connect card payments.") },
  { state: "next", title: t("Validar", "Validate"), text: t("Confirmar que la necesidad existe.", "Confirm the need is real.") },
  { state: "next", title: t("Lanzar y vender", "Launch and sell"), text: t("Sacarlo al mercado.", "Take it to market.") },
];

/* Lo que hay debajo: capacidades de ingeniería detrás de las funciones. */
export const built: { tag: string; title: T; text: T }[] = [
  { tag: "OpenAI · visión", title: t("IA que lee fotos", "AI that reads photos"), text: t("Un producto nace de una foto y un comprobante de pago se lee solo.", "A product is born from a photo and a payment receipt reads itself.") },
  { tag: "Código > IA", title: t("Los montos no los inventa la IA", "The AI never invents amounts"), text: t("La IA interpreta lo que escribes; el código calcula el dinero y todo se puede deshacer.", "The AI interprets what you write; code calculates the money and everything can be undone.") },
  { tag: "Concurrencia", title: t("Apartar sin prometer dos veces", "Reserve without double booking"), text: t("El stock se protege para que dos clientes no se queden con la misma prenda.", "Stock is protected so two customers can't get the same item.") },
  { tag: "Supabase · Auth", title: t("Entrar sin contraseña", "Passwordless sign in"), text: t("Google o enlace al correo, con equipo de cuatro roles y permisos por rol.", "Google or an email link, with a four-role team and per-role permissions.") },
  { tag: "WhatsApp Cloud API", title: t("Pedidos que llegan a WhatsApp", "Orders that reach WhatsApp"), text: t("Conectado a donde ya venden: el pedido sale de la tienda directo al chat.", "Wired to where they already sell: the order goes from the store straight to chat.") },
  { tag: "Next.js 16 · Vitest", title: t("Una tienda por negocio, con pruebas", "A store per business, tested"), text: t("Cada negocio tiene su enlace, su marca y sus datos, y la lógica clave tiene tests.", "Every business gets its own link, brand and data, and the key logic has tests.") },
];
