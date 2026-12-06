/* Vendly: "Un día en Kawaii Corner". Textos, datos de las escenas y fragmentos de código.
   Los números salen del código real (81 archivos .dart, ~23 mil líneas) y los pedidos, productos y chat, de la app. */
import type { Lang } from "@/lib/content";

type T = Record<Lang, string>;
const t = (es: string, en: string): T => ({ es, en });

export const copy = {
  es: {
    kicker: "Proyecto en equipo · App móvil · 2025", h1: ["Tu tienda,", "en el bolsillo."],
    sub: "Un “Shopify local” para emprendedores de El Salvador: la app para vender, cobrar y entregar.",
    line: "Vender por mensajes funciona hasta que los pedidos se pierden entre chats. Vendly junta catálogo, pedidos, clientes y finanzas en una sola app.",
    sign: "Kawaii Corner", closed: "CERRADO", open: "ABIERTO", scroll: "Baja a abrir la tienda",
    mine: "Toda la app móvil la construí yo, de punta a punta.",
    acts: [
      { time: "08:00", title: "Abres la tienda", text: "Cuatro pantallas de bienvenida y listo: sin saber programar, pones tu marca y empiezas a vender.", chips: ["tienda propia", "pagos locales", "envíos", "un solo tablero"] },
      { time: "10:20", title: "Entra el primer pedido", text: "Cada pedido llega con cliente, envío y total. Lo mueves de pendiente a entregado con un toque." },
      { time: "12:40", title: "Repones el estante", text: "Fotos, precio y stock en el catálogo. Lo que se agota se marca solo y lo nuevo se agrega con fotos de la cámara." },
      { time: "15:00", title: "Haces cuentas", text: "Ingresos, ganancias y por dónde te pagan, en gráficas que se dibujan solas." },
      { time: "17:20", title: "Contestas al cliente", text: "Una conversación por cliente, dentro de la app, con el historial a mano." },
      { time: "19:40", title: "Cierras la tienda", text: "Y si trabajas de noche, el modo oscuro. Doce pedidos, $798.74 y a descansar." },
    ],
    cols: ["Pendiente", "Confirmado", "Procesando", "Entregado"], toast: "¡Nuevo pedido!", item: (n: number) => `${n} ${n === 1 ? "artículo" : "artículos"}`,
    shelf: { out: "Agotado", fresh: "Nuevo", stock: "Stock" },
    money: { rev: "Ingresos", net: "Ganancia neta", pay: "Por método de pago", trend: "Tendencia" },
    chat: { name: "Ana Martínez", tag: "Regular", online: "en línea" },
    night: { orders: "pedidos", revenue: "de ingresos", closedBadge: "Cerrado por hoy" },
    reelTitle: ["El resto", "de la tienda"], reelHint: "Sigue bajando",
    tagsTitle: ["Lo que costó", "abrir esta tienda"],
    codeTitle: ["Cómo está", "hecho por dentro"], codeNote: "Fragmentos del repositorio, recortados.",
    foot: "Hecho en Flutter", github: "Ver el código",
  },
  en: {
    kicker: "Team project · Mobile app · 2025", h1: ["Your store,", "in your pocket."],
    sub: "A “local Shopify” for entrepreneurs in El Salvador: the app to sell, get paid and deliver.",
    line: "Selling over messages works until orders get lost between chats. Vendly brings catalog, orders, customers and finances into one app.",
    sign: "Kawaii Corner", closed: "CLOSED", open: "OPEN", scroll: "Scroll to open the shop",
    mine: "I built the whole mobile app myself, end to end.",
    acts: [
      { time: "08:00", title: "You open the shop", text: "Four welcome screens and you're set: no coding, just add your brand and start selling.", chips: ["your own store", "local payments", "shipping", "one dashboard"] },
      { time: "10:20", title: "The first order arrives", text: "Every order comes with customer, shipping and total. Move it from pending to delivered with a tap." },
      { time: "12:40", title: "You restock the shelf", text: "Photos, price and stock in the catalog. What sells out is flagged on its own and new items go in with camera photos." },
      { time: "15:00", title: "You do the books", text: "Revenue, profit and how people pay you, in charts that draw themselves." },
      { time: "17:20", title: "You answer a customer", text: "One conversation per customer, inside the app, with the history at hand." },
      { time: "19:40", title: "You close the shop", text: "And if you work nights, dark mode. Twelve orders, $798.74 and time to rest." },
    ],
    cols: ["Pending", "Confirmed", "Processing", "Delivered"], toast: "New order!", item: (n: number) => `${n} ${n === 1 ? "item" : "items"}`,
    shelf: { out: "Sold out", fresh: "New", stock: "Stock" },
    money: { rev: "Revenue", net: "Net profit", pay: "By payment method", trend: "Trend" },
    chat: { name: "Ana Martínez", tag: "Regular", online: "online" },
    night: { orders: "orders", revenue: "in revenue", closedBadge: "Closed for today" },
    reelTitle: ["The rest", "of the shop"], reelHint: "Keep scrolling",
    tagsTitle: ["What it took", "to open this shop"],
    codeTitle: ["How it's built", "on the inside"], codeNote: "Excerpts from the repository, trimmed.",
    foot: "Built with Flutter", github: "See the code",
  },
};

/* pedidos del demo: [id, cliente, total, artículos, columna inicial] */
export const orders: [string, string, number, number, number][] = [
  ["ORD-2025500", "Ana Martínez", 24.99, 1, 0],
  ["ORD-2025501", "Carlos Rivera", 119.95, 2, 0],
  ["ORD-2025502", "Sofía Hernández", 139.98, 3, 1],
  ["ORD-2025503", "Diego Flores", 12.0, 1, 2],
];

/* estante: [foto, nombre, precio, stock] */
export const shelf: [string, string, number, number][] = [
  ["p-cinamonroll1", "Cinnamoroll Plush", 19.99, 25],
  ["p-labubu3", "Labubu Macaron Series", 24.99, 18],
  ["p-gummybearplush1", "Gummy Bear Plush", 16.5, 31],
  ["p-mokoko", "Labubu Forest Fairy", 29.99, 9],
  ["p-labubu2", "Labubu Coca-Cola", 34.5, 0],
];
export const fresh = "p-labubu1";

/* chat del demo: [quién, texto]; "c" es el cliente y "s" la tienda */
export const chat: ["c" | "s", string][] = [
  ["c", "¡Hola! ¿Tienen el Labubu Forest Fairy disponible?"],
  ["s", "¡Hola Ana! Sí, nos quedan 9 unidades 💜"],
  ["c", "¿Aceptan pago contra entrega?"],
  ["c", "Perfecto, quiero 2. ¿Hacen envíos hoy?"],
];

/* donut de finanzas, tal como sale en la app */
export const donut = [["#4CAF50", 31.4], ["#FF9800", 18.6], ["#9C27B0", 9.8], ["#2196F3", 40.2]] as const;

/* pasillo horizontal: las pantallas que no entraron en el día */
export const reel: { shot: string; bg?: string; title: T; text: T }[] = [
  { shot: "login", bg: "#532ac8", title: t("Entrar", "Sign in"), text: t("Acceso con el logo y un botón. La sesión se guarda.", "Sign-in with the logo and one button. The session is kept.") },
  { shot: "analytics", title: t("Analítica", "Analytics"), text: t("Ingresos, pedidos, ticket promedio y conversión de 30 días.", "Revenue, orders, average ticket and 30-day conversion.") },
  { shot: "best", title: t("Lo más vendido", "Best sellers"), text: t("Un top de productos con unidades y dinero.", "A top of products with units and revenue.") },
  { shot: "customers", title: t("Clientes", "Customers"), text: t("Búsqueda, segmentos y gasto por cliente.", "Search, segments and spend per customer.") },
  { shot: "grid", title: t("Cuadrícula", "Grid view"), text: t("El catálogo también se ve como vitrina.", "The catalog also shows as a showcase.") },
  { shot: "sheet", title: t("Ficha de producto", "Product sheet"), text: t("Foto grande, descripción, SKU y existencias.", "Big photo, description, SKU and inventory.") },
  { shot: "orders", title: t("Filtros de pedidos", "Order filters"), text: t("Por estado de envío y de pago, con rango de fechas.", "By fulfillment and payment status, with a date range.") },
  { shot: "order", title: t("Detalle del pedido", "Order detail"), text: t("Cliente, dirección, artículos y total.", "Customer, address, items and total.") },
  { shot: "profile", title: t("Perfil de la tienda", "Store profile"), text: t("Datos del negocio y ajustes de la cuenta.", "Business info and account settings.") },
];

/* etiquetas de precio: los números del proyecto */
export const tags: { n: string; label: T; color: string }[] = [
  { n: "81", label: t("archivos de Dart", "Dart files"), color: "#C9F0CF" },
  { n: "23k", label: t("líneas de código", "lines of code"), color: "#FFD9B8" },
  { n: "9", label: t("módulos", "modules"), color: "#CFE3FF" },
  { n: "2", label: t("temas: claro y oscuro", "themes: light and dark"), color: "#FFE27A" },
  { n: "1", label: t("persona, de punta a punta", "person, end to end"), color: "#FFC7DC" },
];

/* editor: tres archivos reales (recortados) */
export const files: { name: string; note: T; lines: string[] }[] = [
  { name: "orders_bloc.dart", note: t("Entran eventos, salen estados.", "Events in, states out."), lines: [
    "class OrdersBloc extends Bloc<OrdersEvent, OrdersState> {",
    "  OrdersBloc({required OrdersService ordersService})",
    "      : _ordersService = ordersService,",
    "        super(OrdersInitial()) {",
    "    on<LoadOrders>(_onLoadOrders);",
    "    on<FilterOrdersByStatus>(_onFilterOrdersByStatus);",
    "    on<UpdateOrderStatus>(_onUpdateOrderStatus);",
    "  }",
    "",
    "  Future<void> _onLoadOrders(LoadOrders e, Emitter emit) async {",
    "    emit(OrdersLoading());",
    "    try {",
    "      final orders = await _ordersService.getOrders(",
    "        storeId: e.storeId.toString(),",
    "      );",
    "      emit(OrdersLoaded(orders: orders));",
    "    } catch (err) {",
    "      emit(OrdersError(message: err.toString()));",
    "    }",
    "  }",
    "}",
  ] },
  { name: "app_router.dart", note: t("Un shell con barra inferior.", "A shell with a bottom bar."), lines: [
    "static final GoRouter router = GoRouter(",
    "  initialLocation: '/onboarding',",
    "  routes: [",
    "    GoRoute(path: '/onboarding', name: 'onboarding', ...),",
    "    GoRoute(path: '/login', name: 'login', ...),",
    "    ShellRoute(",
    "      builder: (context, state, child) => MainPage(child: child),",
    "      routes: [",
    "        GoRoute(path: '/home', name: 'home', ...),",
    "        GoRoute(",
    "          path: '/orders',",
    "          pageBuilder: (context, state) => NoTransitionPage(",
    "            child: BlocProvider(",
    "              create: (context) => OrdersBloc(...),",
    "              child: const OrdersPage(),",
    "            ),",
    "          ),",
    "        ),",
    "      ],",
    "    ),",
    "  ],",
    ");",
  ] },
];

export const stack = ["Flutter", "Dart", "BLoC", "Riverpod", "go_router", "Dio", "fl_chart", "WebSocket", "SharedPreferences"];
export const goods = ["p-labubu3", "p-cinamonroll1", "p-mokoko", "p-gummybearplush1", "p-labubu2", "p-labubu1"];
