// ✏️ Historias por proyecto. Un proyecto sin historia usa la página de caso simple.
import type { T } from "./content";

const t = (es: string, en: string): T => ({ es, en });

export type Step = {
  id: string;
  title: T;
  text?: T;
  tags?: T[];                                   // qué hice en esta pantalla, en etiquetas cortas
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
  feature?: "pia";
  note?: T;                                     // aclaración bajo el recorrido
};

export const stories: Record<string, Story> = {
  punch: {
    theme: { brand: "#111111", ink: "#FFFFFF", bg: "#EDEDEB" },
    hero: { layout: "rise", shot: "cover" },
    facts: [
      { label: t("Origen", "Origin"), value: t("Curso Diseño de Productos y Servicios", "Product and Service Design course") },
      { label: t("Estado", "Status"), value: t("Beta en construcción y en pruebas", "Beta, under construction and testing") },
      { label: t("Meta", "Goal"), value: t("Lanzarlo y venderlo", "Launch it and sell it") },
    ],
    tourTitle: t("Lo que ya se puede ver", "What you can already see"),
    steps: [
      { id: "portada", title: t("La portada", "Landing page"), shot: "portada", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Dice sin vueltas que está en construcción y qué se puede hacer hoy.", "It says plainly that it is under construction and what you can do today.") },
      { id: "tienda", title: t("Tienda en línea", "Online store"), shot: "tienda", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Cada negocio tiene su enlace, con categorías, filtros y pedido por WhatsApp.", "Every business gets its own link, with categories, filters and WhatsApp ordering.") },
      { id: "ofertas", title: t("Marketplace", "Marketplace"), shot: "ofertas", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Los productos de las tiendas, juntos, con ofertas, 2x1 y packs.", "Products from all stores together, with deals, two for one and bundles.") },
      { id: "tienda2", title: t("Cada tienda, a su manera", "Every store, its own way"), shot: "tienda2", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Logo, color, frase, entrega y cambios propios.", "Own logo, color, tagline, delivery and exchange policy.") },
      { id: "entrar", title: t("Entrar sin contraseña", "Passwordless sign in"), shot: "entrar", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Con Google o con un enlace al correo.", "With Google or an email link.") },
      { id: "ayuda", title: t("Centro de ayuda", "Help center"), shot: "ayuda", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Respuestas cortas a lo que más se pregunta.", "Short answers to the most common questions.") },
      { id: "inicio", title: t("Inicio del panel", "Dashboard"), shot: "inicio", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Ingresos, ganancia, egresos, pedidos y lo que toca atender hoy.", "Revenue, profit, expenses, orders and what needs attention today.") },
      { id: "productos", title: t("Productos", "Products"), shot: "productos", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Inventario, valor a costo y a venta, margen y lo que no se está moviendo.", "Inventory, cost and sale value, margin and slow movers.") },
      { id: "pedidos", title: t("Pedidos", "Orders"), shot: "pedidos", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Cada apartado hasta la entrega, con vencimiento y cobro en un toque.", "Every hold through delivery, with expiry and one-tap payment.") },
      { id: "vender", title: t("Vender", "Point of sale"), shot: "vender", zoom: { x: 50, y: 50, scale: 1 },
        text: t("En persona o por chat, buscando o escaneando el código.", "In person or by chat, searching or scanning the code.") },
      { id: "movimientos", title: t("Movimientos", "Cash flow"), shot: "movimientos", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Cobros y gastos en orden, con el neto del periodo.", "Payments and expenses in order, with the period net.") },
      { id: "balance", title: t("Balance", "Balance"), shot: "balance", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Patrimonio, cuentas, deudas, quién te debe y estado de resultados.", "Net worth, accounts, debts, who owes you and income statement.") },
      { id: "asistente", title: t("Asistente Punch", "Punch assistant"), shot: "asistente", zoom: { x: 50, y: 50, scale: 1 },
        text: t("Vender, apartar, cobrar o preguntar cuánto ganaste, escribiéndolo.", "Sell, hold, charge or ask what you earned, just by typing.") },
    ],
  },
  vogue: {
    theme: { brand: "#9B1830", ink: "#FFF5F6", bg: "#17070B", heroBg: "#F7E9EB", heroInk: "#2A0A11" },
    hero: { layout: "side", shot: "cover" },
    facts: [
      { label: t("Para quién", "For whom"), value: t("La alta dirección de Vogue El Salvador", "Senior leadership at Vogue El Salvador") },
      { label: t("Mi rol", "My role"), value: t("Lideré el equipo y me encargué del frontend", "Led the team and owned the frontend") },
      { label: t("Datos", "Data"), value: t("API del ERP, consumida a través de un proxy en Next.js para no exponer credenciales", "ERP API, consumed through a Next.js proxy so credentials are never exposed") },
      { label: t("Tecnologías", "Stack"), value: t("Next.js 16, React 19, TypeScript, Tailwind 4, TanStack Query, Recharts y shadcn/ui", "Next.js 16, React 19, TypeScript, Tailwind 4, TanStack Query, Recharts and shadcn/ui") },
    ],
    tourTitle: t("El dashboard, vista por vista", "The dashboard, view by view"),
    steps: [
      { id: "inicio", title: t("Resumen ejecutivo", "Executive summary"), shot: "cover", zoom: { x: 30, y: 30, scale: 1.4 },
        text: t("Activos, reclutamientos, venta y cobro netos, promedios diarios y filtro por rango de fechas.", "Active members, recruits, net sales and collections, daily averages and a date range filter.") },
      { id: "ventas", title: t("Ventas", "Sales"), shot: "ventas", zoom: { x: 25, y: 28, scale: 1.45 },
        text: t("Venta neta contra la meta, devoluciones y los destacados por zona, impulsadora, línea y tipo de crédito.", "Net sales against target, returns and top performers by zone, promoter, line and credit type.") },
      { id: "graficas", title: t("Detalle en gráficas", "Detail in charts"), shot: "graficas", zoom: { x: 28, y: 45, scale: 1.35 },
        text: t("Cada reporte se lee como gráfica y como tabla.", "Every report reads both as a chart and as a table.") },
      { id: "cobros", title: t("Cobros", "Collections"), shot: "cobros", zoom: { x: 25, y: 30, scale: 1.45 },
        text: t("Cobro neto, anulaciones y cumplimiento de la meta, por medio, documento, municipio y zona.", "Net collections, voided payments and target progress, by method, document, municipality and zone.") },
      { id: "activos", title: t("Activos", "Active members"), shot: "activos", zoom: { x: 50, y: 60, scale: 1.35 },
        text: t("Tipo de crédito, distribución por ticket, zona principal y antigüedad de la cartera.", "Credit type, ticket distribution, leading zone and portfolio age.") },
      { id: "reclutamientos", title: t("Reclutamientos", "Recruitment"), shot: "reclutamientos", zoom: { x: 30, y: 55, scale: 1.4 },
        text: t("Total del período, tasa de aprobación y solicitudes en proceso.", "Period total, approval rate and applications in progress.") },
    ],
    note: t("Capturas con datos de ejemplo, no son cifras de la empresa.", "Screens show sample data, not company figures."),
  },
  propi: {
    theme: { brand: "#5FCB87", ink: "#08160F", bg: "#0A150F", heroBg: "#12291C", heroInk: "#F1FBF5" },
    hero: { layout: "side", shot: "cover" },
    facts: [
      { label: t("Tres países", "Three countries"), value: t("El Salvador, Guatemala y Panamá", "El Salvador, Guatemala and Panama") },
      { label: t("Frontend", "Frontend"), value: t("Next.js, React, TypeScript, Tailwind, TanStack Query, React Hook Form y Zod", "Next.js, React, TypeScript, Tailwind, TanStack Query, React Hook Form and Zod") },
      { label: t("Backend y datos", "Backend and data"), value: t("NestJS, TypeORM, PostgreSQL, MongoDB, Redis y APIs REST con Swagger. Migraciones y despliegues a producción, caché e integración con correos.", "NestJS, TypeORM, PostgreSQL, MongoDB, Redis and REST APIs with Swagger. Migrations and production deploys, caching and email integration.") },
      { label: t("Entrega y calidad", "Delivery and quality"), value: t("GCP, GitLab CI/CD, Docker, Argo CD, Jest y Vitest. Revisiones de código y auditoría SEO de las calculadoras.", "GCP, GitLab CI/CD, Docker, Argo CD, Jest and Vitest. Code reviews and an SEO audit of the calculators.") },
      { label: t("Analítica", "Analytics"), value: t("Mixpanel y BigQuery: dashboards de favoritos, listas, búsquedas y preventa, y reportes semanales en Slack.", "Mixpanel and BigQuery: dashboards for favorites, lists, searches and pre-sales, plus weekly Slack reports.") },
      { label: t("Experimentos y personalización", "Experiments and personalization"), value: t("Recomendaciones Para ti y pruebas A/B en el botón de favoritos, las asesorías y las tarjetas.", "For You recommendations and A/B tests on the favorite button, advisory flows and cards.") },
      { label: t("Base del frontend", "Frontend foundations"), value: t("Migración de MUI a componentes propios, internacionalización, accesibilidad, SEO y pruebas.", "Migration from MUI to in-house components, internationalization, accessibility, SEO and tests.") },
      { label: t("Panel interno y servicios", "Internal admin and services"), value: t("Gestión de propiedades y fotos, métricas de asesorías y favoritos en el gestor de visitas, con sus servicios y notificaciones.", "Property and photo management, advisory metrics and favorites in the visit manager, with their services and notifications.") },
      { label: t("En Pia", "In Pia"), value: t("Escrituración con firma electrónica y enlaces de acceso, cotizaciones, roles y permisos, invitaciones y registro de actividad.", "Deeds with e-signature and access links, quotes, roles and permissions, invitations and activity logs.") },
    ],
    tourTitle: t("Lo que construí, pantalla por pantalla", "What I built, screen by screen"),
    steps: [
      { id: "detalle", title: t("Rediseño del detalle de propiedad", "Property page redesign"), shot: "detalle", zoom: { x: 50, y: 50, scale: 1 },
        tags: [t("Rediseño", "Redesign"), t("Venta y renta", "Sale and rent"), t("Mapa", "Map")],
        text: t("Venta y renta: ubicación y lugares cercanos, características y ventajas.", "Sale and rent: location and nearby places, features and advantages.") },
      { id: "proyectos", title: t("Rediseño de proyectos", "Projects redesign"), shot: "proyectos", zoom: { x: 50, y: 50, scale: 1 },
        tags: [t("Rediseño", "Redesign"), t("Proyectos en planos", "Off-plan projects")],
        text: t("La página de cada proyecto, rediseñada de punta a punta.", "Each project page, redesigned end to end.") },
      { id: "parati", title: t("Para ti, con IA", "For You, with AI"), shot: "parati", zoom: { x: 30, y: 62, scale: 1.5 },
        tags: [t("IA", "AI"), t("Personalización", "Personalization"), t("Tarjetas", "Cards")],
        text: t("Recomendaciones personalizadas en el listado: la etiqueta Para ti y un mensaje para cada persona, como «Dentro de tu presupuesto» o cuántas unidades quedan.", "Personalized recommendations in the listing: the For You tag and a message for each person, like “Within your budget” or how many units are left.") },
      { id: "estimado", title: t("Estimado de precio y chat de Rumi", "Price estimate and Rumi chat"), shot: "estimado", zoom: { x: 42, y: 38, scale: 1.45 },
        tags: [t("Backend", "Backend"), t("Generación masiva", "Bulk generation"), t("Chat Rumi", "Rumi chat")],
        text: t("El estimado de venta y renta se calcula y guarda desde el backend, con generación masiva. En la misma página, el chat de Rumi.", "Sale and rent estimates are computed and stored by the backend, with bulk generation. The Rumi chat lives on the same page.") },
      { id: "estimate", title: t("Propi Estimate: análisis con IA", "Propi Estimate: AI analysis"), shot: "estimate", zoom: { x: 50, y: 40, scale: 1 },
        tags: [t("BigQuery", "BigQuery"), t("IA", "AI"), t("Datos de la zona", "Area data")],
        text: t("Con BigQuery y los datos de la zona se sacan los promedios de venta: rango de propiedades similares, precio por m², precio esperado y días promedio en cerrar. La IA escribe el análisis que ve el público, y el equipo lo puede regenerar o editar.", "BigQuery and area data produce sale averages: the range of similar properties, price per m², expected price and average days to close. AI writes the analysis the public sees, and the team can regenerate or edit it.") },
      { id: "galeria", title: t("Galería de fotos", "Photo gallery"), shot: "galeria", zoom: { x: 50, y: 35, scale: 1.3 },
        tags: [t("Escritorio y móvil", "Desktop and mobile"), t("Pinch zoom", "Pinch zoom"), t("Compartir", "Share")],
        text: t("Una galería unificada para escritorio y móvil, con zoom con los dedos y opción de compartir.", "One gallery for desktop and mobile, with pinch to zoom and sharing.") },
      { id: "favoritos", title: t("Favoritos y listas compartidas", "Favorites and shared lists"), shot: "favlistas", zoom: { x: 50, y: 50, scale: 1 },
        tags: [t("Listas", "Lists"), t("Invitaciones por correo", "Email invites"), t("Favoritos", "Favorites")],
        text: t("Guardar propiedades, organizarlas en listas e invitar por correo.", "Save properties, organize them into lists and invite people by email.") },
      { id: "favmapa", title: t("Cada lista, en el mapa", "Every list, on the map"), shot: "favmapa", zoom: { x: 50, y: 50, scale: 1 },
        tags: [t("Mapa", "Map"), t("Comparar", "Compare")],
        text: t("Dentro de una lista: las propiedades junto a su ubicación, ordenadas y listas para comparar.", "Inside a list: properties next to their location, sorted and ready to compare.") },
      { id: "busquedas", title: t("Búsquedas recientes y guardadas", "Recent and saved searches"), shot: "busquedas", zoom: { x: 50, y: 50, scale: 1.4 },
        tags: [t("Búsquedas guardadas", "Saved searches"), t("Muro de login", "Login wall")],
        text: t("Incluye el muro de inicio de sesión para guardar una búsqueda.", "Including the sign-in wall for saving a search.") },
      { id: "capacidad", title: t("Calculadoras", "Calculators"), shot: "01", zoom: { x: 16, y: 30, scale: 1.8 },
        tags: [t("Hipoteca", "Mortgage"), t("Capacidad de compra", "Purchase capacity"), t("SEO", "SEO")],
        text: t("Calculadoras de crédito hipotecario y capacidad de compra.", "Mortgage and purchase capacity calculators.") },
      { id: "comparador", title: t("Comparador", "Comparison tool"), shot: "comparador", zoom: { x: 50, y: 35, scale: 1.3 },
        tags: [t("Lado a lado", "Side by side"), t("Favoritos", "Favorites")],
        text: t("Comparar unidades lado a lado, conectado con favoritos.", "Compare units side by side, connected to favorites.") },
      { id: "asesoria", title: t("Asesorías", "Advisory sessions"), shot: "asesoria", zoom: { x: 50, y: 35, scale: 1.3 },
        tags: [t("Formulario por pasos", "Multi-step form"), t("Zod", "Zod"), t("A/B", "A/B tests"), t("Backend", "Backend")],
        text: t("Formulario por pasos y modal para pedir asesoría, con validación, dos idiomas, medición y pruebas A/B. También el servicio en el backend.", "Multi-step form and modal to request advice, with validation, two languages, tracking and A/B tests. Also the backend service.") },
      { id: "megamenu", title: t("Navbar y mega menú de Comprar en planos", "Navbar and off-plan mega menu"), shot: "megamenu", zoom: { x: 25, y: 5, scale: 1.4 },
        tags: [t("Navbar global", "Global navbar"), t("Mega menú", "Mega menu")],
        text: t("La navegación global del sitio y el menú para comprar en planos.", "The global site navigation and the menu for buying off-plan.") },
      { id: "panama", title: t("Proyectos y landing de Panamá", "Projects and Panama landing"), shot: "panama", zoom: { x: 50, y: 50, scale: 1 },
        tags: [t("Rediseño", "Redesign"), t("Avance de obra", "Construction progress")],
        text: t("Rediseño de la sección de proyectos y de la landing de Panamá, además de avance de obra.", "Redesign of the projects section and the Panama landing, plus construction progress.") },
      { id: "referidos", title: t("Referidos", "Referrals"), shot: "referidos", zoom: { x: 50, y: 35, scale: 1.3 },
        tags: [t("Programa de referidos", "Referral program"), t("Banners", "Banners")],
        text: t("Página y banners del programa de referidos.", "Referral program page and banners.") },
      { id: "panel", title: t("Herramientas internas", "Internal tools"), shot: "panel", zoom: { x: 50, y: 50, scale: 1 },
        tags: [t("Panel interno", "Internal admin"), t("Asesorías", "Advisory sessions"), t("Métricas", "Metrics")],
        text: t("En el gestor de visitas, el equipo revisa cada asesoría, aprueba o cancela y ve quién la atiende. Datos de clientes difuminados.", "In the visit manager, the team reviews each advisory request, approves or cancels it and sees who handles it. Client data blurred.") },
      { id: "lugares", title: t("Lugares cercanos con IA", "Nearby places with AI"), shot: "lugares", zoom: { x: 50, y: 45, scale: 1 },
        tags: [t("IA", "AI"), t("n8n", "n8n"), t("Gemini", "Gemini"), t("Google Places", "Google Places")],
        text: t("Un botón en el panel sugiere los lugares cercanos y ventajas de la zona con un flujo en n8n y Gemini. Cada lugar se verifica en Google, con su foto, categoría y calificación, y aparece en la sección Ubicación de la propiedad.", "A button in the admin suggests nearby places and area perks through an n8n and Gemini workflow. Each place is verified on Google, with its photo, category and rating, and shows up in the property's Location section.") },
    ],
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
  piaOpen: t("Ver el sub-caso", "Open the sub-case"),
};
