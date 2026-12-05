// ✏️ Textos del hero de inicio
import type { T } from "./content";
const t = (es: string, en: string): T => ({ es, en });

export const heroUi = {
  where: t("Desarrolladora fullstack, El Salvador", "Fullstack developer, El Salvador"),
  title: t("Construyo productos web que la gente usa.", "I build web products people use."),
  typo: t("uza", "uze"), // el error que el cursor escribe y corrige antes del final "usa."
  sub: t("Agarrá las piezas, lanzalas y probalas.", "Grab the pieces, throw them and try them."),
  subStill: t("Probá las piezas.", "Try the pieces."),
  view: t("Ver proyecto", "View project"), skip: t("Saltar intro", "Skip intro"), replay: t("Repetir intro", "Replay intro"),
  fake: t("Datos ficticios", "Made-up data"),
  upTo: t("Podrías comprar hasta", "You could buy up to"), income: t("Ingreso mensual", "Monthly income"), calc: t("Cálculo ilustrativo", "Illustrative math"),
  tree: t("Tocá y hacelo crecer", "Tap to make it grow"), grow: t("Hacer crecer el árbol", "Grow the tree"),
  post: t("florero hecho a mano. ¡escribinos!", "handmade vase. message us!"), toStore: t("Convertir en tienda", "Turn into a store"), toPost: t("Volver al post", "Back to post"),
  vase: t("Florero", "Vase"), cash: t("Efectivo", "Cash"), digital: t("Cuenta digital", "Digital account"), sample: t("Ejemplo", "Sample"),
  balance: t("Saldo", "Balance"), notif: t("Banco: compra por $4.50 en Café", "Bank: $4.50 purchase at Café"), tap: t("Tocá para registrar", "Tap to record"),
  saved: t("Gasto registrado", "Expense recorded"), again: t("Reiniciar", "Reset"),
  sales: t("Ventas", "Sales"), ads: t("Pauta", "Ads"), events: t("Eventos", "Events"),
};
