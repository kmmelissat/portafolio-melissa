// ✏️ EDITA AQUÍ: todos tus textos y links viven en este archivo.
export const links = {
  email: "kmmelissat@gmail.com",
  github: "https://github.com/kmmelissat",
  linkedin: "https://www.linkedin.com/in/melissasolorzanot/",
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
  cvHead: t("Casi dos años llevando productos", "Almost two years shipping products"), cvHeadAccent: t("a producción.", "to production."), shake: t("Revolver", "Shake it"), openCase: t("Abrir el proyecto", "Open the project"), pickTool: t("Arrástralas, lánzalas o toca una.", "Drag them, throw them or tap one."), usedIn: t("Usada en", "Used in"), inStack: t("parte de mi stack", "part of my stack"),
  footerHint: t("Tocá la superficie.", "Touch the surface."),
  notFound: t("Esta página no existe.", "This page doesn't exist."),
};

export const mail = {
  compose: t("Mensaje nuevo", "New message"), send: t("Enviar", "Send"), open: t("Abrir", "Open"),
  to: t("Para", "To"), from: t("De", "From"), subject: t("Asunto", "Subject"), message: t("Mensaje", "Message"),
  favorites: t("Favoritos", "Favorites"), elsewhere: t("En la web", "On the web"), inbox: t("Entrada", "Inbox"), drafts: t("Borradores", "Drafts"), sentBox: t("Enviados", "Sent"),
  today: t("Hoy", "Today"), empty: t("No hay mensajes", "No Messages"), none: t("Ningún mensaje seleccionado", "No Message Selected"), reply: t("Responder", "Reply"), close: t("Cerrar mensaje", "Close message"),
  copyAddress: t("Copiar dirección", "Copy address"), you: t("ti", "you"), hello: t("Hola,", "Hi,"), invite: t("Si tienes una idea, un puesto o solo quieres saludar, escríbeme.", "If you have an idea, a role or just want to say hi, write to me."),
  fromHint: t("Tu nombre (opcional)", "Your name (optional)"), bodyHint: t("Hola, Melissa…", "Hi, Melissa…"),
  note: t("Se envía desde esta página.", "Sent right from this page."), real: t("Este formulario es real: tu mensaje llega a mi correo,", "This form is real: your message reaches my inbox,"),
  yourEmail: t("Correo", "Email"), emailHint: t("Para poder responderte", "So I can reply"), sending: t("Enviando…", "Sending…"), delivered: t("Enviado a mi correo. Gracias por escribir.", "Sent to my inbox. Thanks for writing."),
  failed: t("No se pudo enviar. Intenta de nuevo o copia la dirección.", "It couldn't be sent. Try again or copy the address."), limit: t("Demasiados envíos. Intenta en unos minutos.", "Too many messages. Try again in a few minutes."),
  ideas: [
    { label: t("Una oportunidad", "An opportunity"), body: t("Hola, Melissa. Tenemos una oportunidad que podría interesarte: ", "Hi, Melissa. We have an opportunity you might like: ") },
    { label: t("Un proyecto", "A project"), body: t("Hola, Melissa. Tengo un proyecto en mente: ", "Hi, Melissa. I have a project in mind: ") },
    { label: t("Solo saludar", "Just saying hi"), body: t("Hola, Melissa. Vi tu portafolio y quería saludarte.", "Hi, Melissa. I saw your portfolio and wanted to say hi.") },
  ],
};

export const pillars = [
  { title: t("Frontend", "Frontend"), text: t("Interfaces en Next.js, React y TypeScript: componentes, calculadoras, navegación y landing pages.", "Interfaces in Next.js, React and TypeScript: components, calculators, navigation and landing pages.") },
  { title: t("Datos de producto", "Product data"), text: t("Instrumentación de eventos, funnels, retención y dashboards en Mixpanel.", "Event instrumentation, funnels, retention and dashboards in Mixpanel.") },
  { title: t("Producto y diseño", "Product and design"), text: t("Ideas propias como Punch y bloomé, desde la marca hasta la experiencia.", "My own ideas like Punch and bloomé, from brand to experience.") },
];

export type Project = {
  slug: string; name: string; role: T; period: T; line: T; context: T;
  did: T[]; detail?: T; disclaimer?: T; decisions: T[]; stack: string[]; url?: string;
  /* un solo resultado, grande, para entender el impacto en segundos */
  impact?: { value: T; text: T; mine: T };
};

/* El orden de esta lista es el orden en el sitio */
export const projects: Project[] = [
  { slug: "propi", name: "Propi", role: same("Fullstack Engineer"), period: t("Abril 2026 a la actualidad", "April 2026 to present"),
    line: t("De “¿me alcanza?” a buscar casa.", "From “can I afford this?” to house hunting."),
    impact: { value: same("72%"), text: t("de quienes completaron la calculadora de capacidad de compra pasaron a ver propiedades.", "of people who completed the affordability calculator went on to view properties."), mine: t("La hice de punta a punta en Propi.", "I built it end to end at Propi.") },
    context: t("Marketplace inmobiliario en El Salvador, Guatemala y Panamá.", "A real estate marketplace in El Salvador, Guatemala and Panama."),
    did: [t("Calculadoras de crédito hipotecario y capacidad de compra.", "Mortgage and purchase capacity calculators."), t("Favoritos.", "Favorites."),
      t("Navbar y mega menú de Comprar en planos.", "Navbar and the off-plan buying mega menu."), t("Avances de obra.", "Construction progress updates."),
      t("Rediseño de proyectos y de la landing de Panamá.", "Redesign of the projects and the Panama landing page."), t("Recomendaciones Para ti con IA en el listado.", "AI-powered For You recommendations in the listing."), t("Sugerencias de lugares cercanos con IA (n8n y Gemini).", "AI-suggested nearby places (n8n and Gemini)."), t("Propi Estimate: promedios de venta por zona con BigQuery y análisis con IA.", "Propi Estimate: area sale averages with BigQuery and AI analysis."), t("Analítica en Mixpanel.", "Analytics in Mixpanel.")],
    decisions: [], stack: ["Next.js", "React", "TypeScript", "Tailwind", "NestJS", "PostgreSQL", "MongoDB", "Redis", "GCP", "BigQuery", "Mixpanel", "n8n", "Gemini"], url: "https://propilatam.com" },
  { slug: "boxful", name: "Boxful", role: same("Fullstack Developer"), period: t("Abril 2025 a marzo 2026", "April 2025 to March 2026"),
    line: t("Logística que ya está en producción.", "Logistics, live in production."),
    context: t("Plataforma tecnológica de logística. Trabajé a tiempo completo en frontend y backend, cada vez más enfocada en frontend y experiencia de usuario.", "A logistics technology platform. I worked full time across frontend and backend, increasingly focused on frontend and user experience."),
    did: [t("Ship by Link: participé en la funcionalidad para crear envíos por enlace sin entrar al portal, con modales, permisos validados en el servidor (SSR) y disponibilidad por país.", "Ship by Link: I helped build link-based shipment creation without portal access, with modals, server-side (SSR) permission checks and per-country availability."),
      t("Entrega en agencias: endpoints, selección de agencia en el flujo de envío y nuevo formato de guía para El Salvador.", "Agency delivery: endpoints, agency selection in the shipping flow and a new waybill format for El Salvador."),
      t("Mapa y Uber Courier: rediseño de la creación de envíos con ubicación en mapa para Costa Rica y Nicaragua, e integración de Uber Courier.", "Maps and Uber Courier: redesigned shipment creation around map location for Costa Rica and Nicaragua, and integrated Uber Courier."),
      t("Shopify: integración que genera envíos desde las órdenes de la tienda, y webinar para enseñar a los clientes a usarla.", "Shopify: an integration that creates shipments from store orders, plus a webinar teaching clients how to use it."),
      t("Créditos: colaboré en la plataforma para solicitar líneas de crédito y darles seguimiento.", "Credits: I collaborated on the platform to request credit lines and track them."),
      t("Collect: modalidad de pago en la que el cliente final paga en efectivo solo el envío, limitada a Express en El Salvador.", "Collect: a payment mode where the recipient pays only shipping in cash, limited to Express in El Salvador."),
      t("Configuración del cliente: rediseño en secciones, API dividida en endpoints por responsabilidad y datos bancarios para cuatro países.", "Client settings: redesigned into sections, the API split into focused endpoints and bank details for four countries."),
      t("Back2Basics: módulo administrativo para que el equipo comercial siga las recolecciones de clientes nuevos.", "Back2Basics: an admin module so the sales team can follow pickups from new clients."),
      t("Couriers: módulo para ver paqueteras, su cobertura por municipio, efectividad, servicios y calificaciones de los usuarios.", "Couriers: a module to browse carriers, their coverage by municipality, effectiveness, services and user ratings."),
      t("Analíticas y dashboard: rediseño de las analíticas y del dashboard del cliente para seguir sus envíos y métricas de un vistazo.", "Analytics and dashboard: redesigned client analytics and dashboard to follow shipments and metrics at a glance."),
      t("Módulos de admin: varios módulos administrativos end to end, del modelo de datos en NestJS, Prisma y MongoDB hasta la interfaz.", "Admin modules: several end-to-end admin modules, from the data model in NestJS, Prisma and MongoDB to the interface."),
      t("Además: refactorización, corrección de bugs y mejoras continuas en el portal y el backend.", "Also: refactoring, bug fixes and ongoing improvements across the portal and backend.")],
    decisions: [], stack: ["Next.js", "React", "TypeScript", "Ant Design", "Tailwind", "Redux", "NextAuth", "NestJS", "Prisma", "MongoDB"] },
  { slug: "punch", name: "Punch", role: t("Emprendimiento propio, en equipo", "My own venture, with a team"), period: same("2026"),
    line: t("Vender por redes, con cuentas claras.", "Selling on social media, with clear books."),
    context: t("Nació como proyecto de una materia y hoy es una aplicación completa en construcción: tienda en línea y cuentas para quienes venden por redes en El Salvador.", "It started as a class project and is now a full application under construction: online store and bookkeeping for people selling on social media in El Salvador."),
    did: [], decisions: [t("En el marketplace los productos van primero.", "In the marketplace, products come first."), t("Las páginas de tienda no muestran competencia.", "Store pages show no competitors.")],
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind 4", "Supabase", "OpenAI", "WhatsApp Cloud API", "Vitest"], url: "https://punch-pink.vercel.app" },
  { slug: "vogue", name: "Vogue El Salvador", role: t("Líder de equipo y frontend", "Team lead and frontend"), period: same("2026"),
    line: t("Un dashboard para decidir desde arriba.", "A dashboard for decisions at the top."),
    context: t("Propuesta de dashboard de gestión automatizado para la alta dirección, integrado con su ERP.", "A proposal for an automated management dashboard for senior leadership, integrated with their ERP."),
    did: [t("Lideré el equipo del proyecto.", "Led the project team."), t("Me encargué del frontend.", "Owned the frontend.")],
    decisions: [], stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind 4", "Recharts", "shadcn/ui"] },
  { slug: "bloome", name: "bloomé", role: t("Proyecto personal", "Personal project"), period: same("2026"),
    line: t("No la encontré, así que la estoy haciendo.", "I couldn't find it, so I'm building it."),
    context: t("Buscaba una app de finanzas y no encontraba nada que me sirviera. Así que empecé a prototipar y a construir la mía, con conexiones y todo.", "I was looking for a finance app and couldn't find anything that worked for me. So I started prototyping and building my own, connections and all."),
    did: [t("El backend.", "The backend."), t("Diseños de demo.", "Demo designs.")],
    detail: t("Todavía está en construcción: por ahora tengo el backend y los diseños de demo.", "Still a work in progress: for now I have the backend and the demo designs."),
    decisions: [], stack: ["Figma", "Product", "UI design", "Backend"], url: "https://bloome-beta.vercel.app" },
  { slug: "rumbo", name: "Rumbo", role: t("Proyecto en equipo", "Team project"), period: same("2026"),
    line: t("Lo que pasa en El Salvador, en un solo lugar.", "Everything happening in El Salvador, in one place."),
    context: t("Nació como plan de negocio en ESEN. Además del plan, construimos la app: un prototipo para descubrir eventos locales, armar el fin de semana y comprar boletos.", "It started as a business plan at ESEN. Besides the plan, we built the app: a prototype to discover local events, plan the weekend and buy tickets."),
    did: [], decisions: [], stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind 4", "Motion", "qrcode.react"], url: "https://rumbo-mu-gules.vercel.app" },
  { slug: "tarraula", name: "Tarraula", role: t("Diseño y desarrollo (rediseño conceptual)", "Design and development (concept redesign)"), period: same("2026"),
    line: t("Del plano a la sala terminada.", "From the plan to the finished room."),
    context: t("Rediseño del sitio de un estudio de diseño de interiores. Su proceso (escuchar, diseñar, construir) se volvió la forma de contar el sitio. Partí de tres colores de marca para derivar todo un sistema de diseño, y armé una capa de movimiento que se activa con atributos en el HTML.", "A redesign of an interior design studio's website. Its process (listen, design, build) became the way the site tells its story. I started from three brand colors to derive a full design system, and built a motion layer driven by attributes in the HTML."),
    disclaimer: t("Aviso: no estoy asociada con Tarraula. Es un ejercicio de rediseño independiente; las fotos y los textos pertenecen a tarraula.us.", "Disclaimer: I am not associated with Tarraula. This is an independent redesign exercise; the photos and text belong to tarraula.us."),
    did: [t("Tokens de color: tres colores de marca y escalas derivadas con color-mix.", "Color tokens: three brand colors and scales derived with color-mix."),
      t("Tipografía: Playfair Display para titulares y DM Sans para el texto.", "Typography: Playfair Display for headlines and DM Sans for text."),
      t("Una página /design-system con todos los tokens a la vista.", "A /design-system page with every token on display."),
      t("Capa de movimiento con atributos data-*: split, reveal, stagger, clip, parallax, count y magnetic.", "A motion layer with data-* attributes: split, reveal, stagger, clip, parallax, count and magnetic."),
      t("Portada con rejilla de plano y palabra que cambia; sección de proceso con línea que se llena al hacer scroll.", "Hero with a blueprint grid and a changing word; a process section with a line that fills on scroll.")],
    decisions: [t("Esquinas casi rectas, como un plano.", "Almost square corners, like a floor plan."), t("Todo el movimiento se respeta con reducir movimiento activado.", "All motion respects the reduced-motion setting.")],
    stack: ["Next.js 16", "React 19", "Tailwind 4", "GSAP", "Lenis", "Playfair Display", "DM Sans"], url: "https://tarraula-gamma.vercel.app" },
  { slug: "britcham", name: "BritCham", role: t("Diseño y desarrollo (rediseño conceptual)", "Design and development (concept redesign)"), period: same("2026"),
    line: t("Del sitio que había al que debe ser.", "From the site that was to the one it should be."),
    context: t("Rediseño de la Cámara de Comercio Británico Salvadoreña: modernizar el sitio sin perder el tono profesional. Partí de un inventario del sitio original, documenté lo roto o faltante y definí una guía de diseño y de movimiento antes de construir.", "A redesign of the British Salvadoran Chamber of Commerce: modernize the site without losing its professional tone. I started from an inventory of the original site, documented what was broken or missing and defined a design and motion guide before building."),
    disclaimer: t("Aviso: no estoy asociada con BritCham. Es un ejercicio de rediseño independiente; los contenidos pertenecen a la organización.", "Disclaimer: I am not associated with BritCham. This is an independent redesign exercise; the content belongs to the organization."),
    did: [t("Inventario del sitio original: 13 secciones en español e inglés y más de 130 notas.", "Inventory of the original site: 13 sections in Spanish and English and 130+ posts."),
      t("Documento de contenido roto o faltante, para que la cámara lo confirme.", "A document of broken or missing content, for the chamber to confirm."),
      t("Guía de diseño: principios, identidad (azul, rojo, Montserrat) y un guiño a la Union Jack.", "Design guide: principles, identity (blue, red, Montserrat) and a Union Jack nod."),
      t("Portada partida con corte diagonal y franjas, y página de Membresía con precios primero.", "Split hero with a diagonal cut and stripes, and a Membership page with pricing first."),
      t("Un solo ritmo de animación (0,9 s, power3.out, 24 px) definido en un único archivo.", "One animation rhythm (0.9 s, power3.out, 24 px) defined in a single file."),
      t("Formulario de contacto recreado con Resend y sitio en español e inglés.", "Contact form rebuilt with Resend and the site in Spanish and English.")],
    decisions: [t("Contenido real: no se inventa nada.", "Real content: nothing is made up."), t("Descarté la cinta de palabras, la sección horizontal fija, el texto sobre la foto y los botones en la portada.", "I cut the word ticker, the pinned horizontal section, text over the photo and hero buttons."), t("Máximo un efecto protagonista por página.", "At most one lead effect per page.")],
    stack: ["Next.js 16", "React 19", "Tailwind 4", "GSAP", "Lenis", "next-intl", "Resend"], url: "https://britcham-self.vercel.app" },
  { slug: "sourceai", name: "SourceAI", role: t("Proyecto", "Project"), period: same("2026"),
    line: t("Un chat conectado a n8n.", "A chat wired to n8n."),
    context: t("Asistente de IA para consultar código, documentación y procesos: interfaz en Next.js y respuestas orquestadas en n8n.", "An AI assistant for code, documentation and processes: a Next.js interface with answers orchestrated in n8n."),
    did: [], decisions: [], stack: ["n8n", "Next.js", "React", "TypeScript", "Tailwind", "GSAP"], url: "https://sourceai-red.vercel.app" },
  { slug: "espino", name: "Salvemos El Espino", role: t("Diseño y desarrollo", "Design and development"), period: same("2026"),
    line: t("Un sitio por una causa.", "A website for a cause."),
    context: t("Side project por diversión para una causa ambiental en San Salvador: un sitio de concientización con logo SVG, grid editorial y animaciones GSAP en cada sección. Nunca fue público.", "A just-for-fun side project for an environmental cause in San Salvador: an awareness website with an SVG logo, editorial grid and GSAP animations in every section. It was never made public."),
    disclaimer: t("Aviso: nunca me asocié con el grupo ni con el movimiento. Fue un proyecto personal e independiente.", "Disclaimer: I was never associated with the group or the movement. This was a personal, independent project."),
    did: [], decisions: [], stack: ["Next.js", "React", "GSAP", "SVG", "UI design"], url: "https://salvemoselespino.vercel.app" },
  { slug: "cicd", name: "CI/CD y observabilidad", role: t("Proyecto de equipo (DevOps y Métricas)", "Team project (DevOps and Metrics)"), period: t("Ciclo 3 · 2026", "Term 3 · 2026"),
    line: t("De un pull request a producción, con evidencia.", "From a pull request to production, with evidence."),
    context: t("Plataforma de notificaciones multicanal desplegada en K3s sobre una VM de Azure con Terraform, entrega controlada con GitHub Actions y observabilidad con Prometheus, Grafana y OpenTelemetry.", "A multichannel notifications platform deployed on K3s on an Azure VM with Terraform, gated delivery with GitHub Actions and observability with Prometheus, Grafana and OpenTelemetry."),
    did: [t("Terraform con estado remoto y OIDC de mínimo privilegio, sin contraseñas guardadas.", "Terraform with remote state and least-privilege OIDC, no stored passwords."),
      t("Pipelines de CI, publicación de imagen, entrega a dev y prod con aprobación, y rollback.", "CI, image publishing, dev and gated prod delivery, and rollback pipelines."),
      t("Una sola imagen de Docker para API, worker y migraciones; manifiestos con Kustomize.", "One Docker image for API, worker and migrations; Kustomize manifests."),
      t("Control de costos: apagado programado, alertas de presupuesto y reconstrucción desde cero.", "Cost control: scheduled shutdown, budget alerts and rebuild from scratch.")],
    decisions: [], stack: ["Terraform", "Docker", "GitHub Actions", "Kubernetes", "Azure", "Prometheus", "Grafana", "OpenTelemetry", "FastAPI", "PostgreSQL"] },
  { slug: "carlitos", name: "Carlito's", role: t("Diseño y desarrollo fullstack, en solitario", "Solo design and fullstack development"), period: t("Julio 2025", "July 2025"),
    line: t("Snacks del campus, hasta tu aula.", "Campus snacks, to your classroom."),
    context: t("Tienda en línea para ESEN: catálogo, carrito, checkout con entrega al aula y un panel de administración para productos, pedidos, clientes y analítica.", "An online shop for ESEN: catalog, cart, checkout with delivery to the classroom and an admin panel for products, orders, customers and analytics."),
    did: [], decisions: [], stack: ["Next.js 15", "React 19", "TypeScript", "Tailwind", "Ant Design", "Zustand", "Firebase", "Firestore", "Recharts", "Vercel"], url: "https://carlitos-esen.vercel.app" },
  { slug: "vendly", name: "Vendly", role: t("Toda la app móvil, en Flutter (proyecto en equipo)", "The whole mobile app, in Flutter (team project)"), period: t("Ciclo 3 · 2025", "Term 3 · 2025"),
    line: t("Tu tienda, en el bolsillo.", "Your store, in your pocket."),
    context: t("Un “Shopify local” para emprendedores de El Salvador: app móvil para manejar catálogo, pedidos, clientes y finanzas, pensada para pagos y envíos locales.", "A “local Shopify” for entrepreneurs in El Salvador: a mobile app to manage catalog, orders, customers and finances, designed around local payments and shipping."),
    did: [t("Construí toda la app móvil en Flutter: onboarding, acceso, inicio, pedidos, productos, finanzas, clientes con chat, analítica y perfil.", "I built the whole mobile app in Flutter: onboarding, sign-in, home, orders, products, finances, customers with chat, analytics and profile."),
      t("Estado con BLoC, rutas con go_router y una capa de datos con Dio.", "State with BLoC, routing with go_router and a data layer with Dio."),
      t("Tema claro y oscuro, gráficas con fl_chart y chat con WebSocket.", "Light and dark themes, charts with fl_chart and chat over WebSocket."),
      t("Un adaptador de Dio con datos en memoria para que la app corra sin el API.", "A Dio adapter with in-memory data so the app runs without the API.")],
    decisions: [], stack: ["Flutter", "Dart", "BLoC", "Riverpod", "go_router", "Dio", "fl_chart", "WebSocket"], url: "https://github.com/kmmelissat/vendly" },
  { slug: "planify", name: "Planify", role: t("Proyecto de equipo", "Team project"), period: same("2026"),
    line: t("El agente propone. Tú decides.", "The agent proposes. You decide."),
    context: t("Aplicación de planificación académica y personal: registras tareas y disponibilidad, un agente de IA propone un plan semanal y tú lo apruebas, editas o rechazas. Cada decisión queda en el historial.", "An academic and personal planning app: you log tasks and availability, an AI agent proposes a weekly plan and you approve, edit or reject it. Every decision is kept in the history."),
    did: [], decisions: [], stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind 4", "Zustand", "Base UI", "date-fns", "Motion"], url: "https://github.com/kmmelissat/planify" },
  { slug: "logitrack", name: "LogiTrack", role: t("Backend, API de gestión de flotas", "Backend, fleet management API"), period: t("Junio a septiembre 2025", "June to September 2025"),
    line: t("Cada vehículo, cada ruta, bajo control.", "Every vehicle, every route, under control."),
    context: t("API REST para operaciones logísticas en Centroamérica: administra vehículos, rutas, eventos GPS, mantenimiento y los check-ins de los conductores. Es solo backend, así que el código y la documentación de la API viven en GitHub.", "A REST API for logistics operations in Central America: it manages vehicles, routes, GPS events, maintenance and driver check-ins. It is backend only, so the code and the API docs live on GitHub."),
    did: [t("Autenticación con correo y contraseña y con Google OAuth, sesiones con JWT y roles (admin, logística y conductor).", "Email and password and Google OAuth sign-in, JWT sessions and role guards (admin, logistics and driver)."),
      t("Vehículos con su estado (activo, mantenimiento o retirado) y bitácora de mantenimiento por unidad.", "Vehicles with their status (active, maintenance or retired) and a maintenance log per unit."),
      t("Rutas programadas, simulación de eventos GPS y detección de desvíos no autorizados, con Google Maps.", "Scheduled routes, simulated GPS events and detection of unauthorized deviations, with Google Maps."),
      t("Entradas y salidas de los conductores.", "Driver check-in and check-out records."),
      t("Documentación interactiva con Swagger y pruebas con Jest.", "Interactive docs with Swagger and tests with Jest.")],
    decisions: [], stack: ["NestJS", "TypeScript", "MongoDB", "Mongoose", "Passport", "JWT", "Google OAuth", "Swagger", "Jest"], url: "https://github.com/kmmelissat/logitrack" },
  { slug: "pollo-campero", name: "Pollo Campero", role: t("Backend, sistema distribuido (proyecto académico)", "Backend, distributed system (academic project)"), period: t("Marzo 2026", "March 2026"),
    line: t("Un pedido, tres servicios, cero bloqueos.", "One order, three services, zero blocking."),
    context: t("Sistema distribuido de pedidos de comida a domicilio, hecho como proyecto académico y sin relación con la marca. Son microservicios que se hablan por HTTP y por mensajes, con una base de datos replicada. Es solo backend: el código vive en GitHub.", "A distributed food delivery ordering system, built as an academic project and unrelated to the brand. It is microservices that talk over HTTP and messages, with a replicated database. It is backend only: the code lives on GitHub."),
    did: [t("Tres microservicios en Node.js, Express y TypeScript: menú, pedidos y notificaciones.", "Three microservices in Node.js, Express and TypeScript: menu, orders and notifications."),
      t("PostgreSQL con réplica por replicación lógica: los pedidos se escriben en la primaria y se leen desde la réplica.", "PostgreSQL with logical replication: orders are written to the primary and read from the replica."),
      t("Eventos de pedido con RabbitMQ para que las notificaciones no frenen la API.", "Order events over RabbitMQ so notifications never slow the API down."),
      t("Todo se levanta con Docker Compose, y hay manifiestos de Kubernetes con dos réplicas del servicio de pedidos.", "Everything starts with Docker Compose, and there are Kubernetes manifests running two replicas of the order service.")],
    decisions: [], stack: ["Node.js", "Express", "TypeScript", "PostgreSQL", "RabbitMQ", "Docker", "Kubernetes"], url: "https://github.com/kmmelissat/pollo-campero" },
];

/* Apps que todavía no tienen caso: su ventana solo avisa que se están agregando.
   Cuando una esté lista, pasala a projects. */
export const pending: { slug: string; name: string }[] = [];
export const pendingUi = {
  title: t("Agregando…", "Adding in progress…"),
  text: t("Pronto vas a poder ver este proyecto acá.", "This project will be here soon."),
};

export const path = [
  { id: "propi", what: "Propi", color: "#1fa463", project: "propi", when: t("Abril 2026 a la actualidad", "April 2026 to present"), role: same("Fullstack Engineer"), mode: t("tiempo completo en 2026, freelance por proyecto desde enero 2027", "full time in 2026, project-based freelance from January 2027"),
    detail: t("Marketplace inmobiliario en El Salvador, Guatemala y Panamá. Desarrollo frontend y analítica de producto.", "Real estate marketplace in El Salvador, Guatemala and Panama. Frontend development and product analytics."),
    stats: [
      { value: t("30 mil+", "30k+"), label: t("visitantes mensuales en el marketplace", "monthly visitors on the marketplace") },
      { value: t("10→32%", "10→32%"), label: t("interacción con el mapa, contribuyendo con el rediseño del detalle de propiedad", "map interaction, helped by the property page redesign") },
      { value: same("72%"), label: t("de quienes completaron la calculadora de capacidad de compra pasaron a ver propiedades (la hice de punta a punta)", "of people who completed the affordability calculator went on to view properties (built it end to end)") },
    ],
    did: [t("Rediseño de la página de detalle de propiedades.", "Redesigned the property detail page."), t("Búsquedas guardadas y recientes, favoritos y listas compartidas, de punta a punta.", "Saved and recent searches, favorites and shared lists, end to end."),
      t("Calculadoras de crédito hipotecario y capacidad de compra.", "Mortgage and purchase capacity calculators."), t("Mega menú de Comprar en planos, avances de obra y landing de Panamá.", "Off-plan mega menu, construction updates and the Panama landing page."), t("Analítica de producto en Mixpanel.", "Product analytics in Mixpanel.")],
    stack: ["Next.js", "React", "TypeScript", "Tailwind", "NestJS", "PostgreSQL", "MongoDB", "Redis", "GCP", "BigQuery", "Mixpanel"] },
  { id: "boxful", what: "Boxful", color: "#f4491f", project: "boxful", when: t("Abril 2025 a marzo 2026", "April 2025 to March 2026"), role: same("Fullstack Developer"), mode: t("tiempo completo", "full time"),
    detail: t("Plataforma de logística en producción: panel administrativo, aplicación web y API.", "A logistics platform in production: admin panel, web app and API."),
    stats: [{ value: t("1 año", "1 year"), label: t("a tiempo completo en frontend y backend", "full time across frontend and backend") }, { value: same("4"), label: t("países con datos bancarios en la nueva configuración de clientes", "countries with bank details in the new client settings") }],
    did: [t("Ship by Link: envíos creados por enlace sin entrar al portal.", "Ship by Link: shipments created from a link, without portal access."), t("Entrega en agencias, mapa de ubicación e integración de Uber Courier.", "Agency delivery, location maps and the Uber Courier integration."),
      t("Integración con Shopify y webinar para clientes.", "Shopify integration and a webinar for clients."), t("Créditos, Collect y módulo comercial Back2Basics.", "Credits, Collect and the Back2Basics sales module.")],
    stack: ["Next.js", "React", "TypeScript", "Ant Design", "Tailwind", "Redux", "NextAuth", "NestJS", "Prisma", "MongoDB"] },
  { id: "esen", what: "ESEN", color: "#2456a6", project: null, when: t("En curso", "Ongoing"), role: t("Ingeniería en Desarrollo de Software y Negocios Digitales", "Software Development and Digital Business Engineering"),
    detail: t("Último año de la carrera, con beca Strachan 2026 y 2027.", "Final year, on a Strachan scholarship for 2026 and 2027."),
    stats: [{ value: same("9.1"), label: t("CUM", "GPA (CUM)") }, { value: same("2023→"), label: t("en el Cuadro de Honor en todos los ciclos", "on the Honor Roll every term") }, { value: same("C2"), label: t("español e inglés", "Spanish and English") }],
    did: [t("Modelo de Naciones Unidas.", "Model United Nations."), t("Sociedad de Alumnos Emprendedores.", "Student Entrepreneurs Society.")],
    stack: [] },
];

type Tool = { name: string; mark: string; logo?: string; bg: string; ink?: string; alias?: string[] };
export const toolbox: { name: T; items: Tool[] }[] = [
  { name: same("Frontend"), items: [
    { name: "React", logo: "react", mark: "⚛", bg: "#20232a", ink: "#61dafb" }, { name: "Next.js", logo: "next", mark: "N", bg: "#000" }, { name: "TypeScript", logo: "typescript", mark: "TS", bg: "#3178c6" },
    { name: "Tailwind", logo: "tailwind", mark: "≈", bg: "#0ea5e9" }, { name: "Ant Design", logo: "antd", mark: "A", bg: "#0170fe" }, { name: "shadcn/ui", logo: "shadcn", mark: "/", bg: "#111" },
    { name: "Redux", logo: "redux", mark: "Rx", bg: "#764abc" }, { name: "Zustand", mark: "🐻", bg: "#443e38" }, { name: "NextAuth", mark: "🔐", bg: "#7b3fe4" },
    { name: "Recharts", mark: "📈", bg: "#22b5bf" }, { name: "Motion", logo: "motion", mark: "M", bg: "#0055ff" }, { name: "GSAP", logo: "gsap", mark: "G", bg: "#0e100f", ink: "#0ae448" }] },
  { name: t("Backend y datos", "Backend and data"), items: [
    { name: "Node.js", logo: "node", mark: "JS", bg: "#3c873a", alias: ["NestJS", "Express"] }, { name: "NestJS", logo: "nest", mark: "Ne", bg: "#e0234e" }, { name: "Express", logo: "express", mark: "Ex", bg: "#333" },
    { name: "FastAPI", logo: "fastapi", mark: "⚡", bg: "#009688" }, { name: "SQL", mark: "SQL", bg: "#51606f", alias: ["PostgreSQL"] }, { name: "PostgreSQL", logo: "postgres", mark: "Pg", bg: "#336791" },
    { name: "MongoDB", logo: "mongo", mark: "M", bg: "#023430", ink: "#00ed64" }, { name: "Prisma", logo: "prisma", mark: "Pr", bg: "#0c344b" }, { name: "Redis", logo: "redis", mark: "R", bg: "#d82c20" },
    { name: "Supabase", logo: "supabase", mark: "S", bg: "#1c1c1c", ink: "#3ecf8e" }, { name: "Firebase", logo: "firebase", mark: "F", bg: "#dd2c00", alias: ["Firestore"] }, { name: "RabbitMQ", logo: "rabbitmq", mark: "Rq", bg: "#ff6600" },
    { name: "Swagger", logo: "swagger", mark: "{}", bg: "#6b9e1f" }] },
  { name: t("Nube y DevOps", "Cloud and DevOps"), items: [
    { name: "Google Cloud", logo: "gcloud", mark: "☁", bg: "#4285f4", alias: ["GCP"] }, { name: "Azure", mark: "Az", bg: "#0078d4" }, { name: "Vercel", logo: "vercel", mark: "▲", bg: "#000" },
    { name: "Docker", logo: "docker", mark: "🐳", bg: "#1d63ed" }, { name: "Kubernetes", logo: "kubernetes", mark: "K8s", bg: "#326ce5" }, { name: "Terraform", logo: "terraform", mark: "Tf", bg: "#7b42bc" },
    { name: "GitHub Actions", logo: "ghactions", mark: "GA", bg: "#2088ff" }, { name: "Prometheus", logo: "prometheus", mark: "P", bg: "#e6522c" }, { name: "Grafana", logo: "grafana", mark: "G", bg: "#f46800" },
    { name: "OpenTelemetry", logo: "otel", mark: "OT", bg: "#425cc7" }] },
  { name: t("Analítica", "Analytics"), items: [
    { name: "BigQuery", logo: "bigquery", mark: "BQ", bg: "#1a73e8" }, { name: "Mixpanel", logo: "mixpanel", mark: "Mx", bg: "#7856ff" }, { name: "Power BI", mark: "BI", bg: "#f2c811", ink: "#1d1d1f" }] },
  { name: t("Móvil", "Mobile"), items: [
    { name: "Flutter", logo: "flutter", mark: "F", bg: "#02569b" }, { name: "Dart", logo: "dart", mark: "D", bg: "#0175c2" }, { name: "BLoC", mark: "Bl", bg: "#1d4ed8" },
    { name: "Riverpod", mark: "Rv", bg: "#0f766e" }, { name: "go_router", mark: "↪", bg: "#4b5563" }, { name: "Dio", mark: "Di", bg: "#7c3aed" },
    { name: "fl_chart", mark: "◔", bg: "#e11d48" }, { name: "WebSocket", mark: "⇄", bg: "#0891b2" }] },
  { name: t("Diseño, IA y calidad", "Design, AI and quality"), items: [
    { name: "Figma", logo: "figma", mark: "F", bg: "#1e1e1e", ink: "#ff7262" }, { name: "OpenAI", mark: "✺", bg: "#10a37f" }, { name: "n8n", logo: "n8n", mark: "n8n", bg: "#ea4b71" },
    { name: "WhatsApp Cloud API", logo: "whatsapp", mark: "W", bg: "#25d366" }, { name: "Vitest", logo: "vitest", mark: "V", bg: "#fcc72b", ink: "#1d1d1f" }, { name: "Jest", logo: "jest", mark: "J", bg: "#99425b" }] },
];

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
