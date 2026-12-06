/* Planify: historia "del caos al orden". Los datos son de ejemplo (la API ya no está en línea) y salen del mismo mock de las capturas */
type L = { es: string; en: string };
const l = (es: string, en: string): L => ({ es, en });

export type Pri = "urgente" | "alta" | "media" | "baja";
export const priColor: Record<Pri, string> = { urgente: "#FF8FA3", alta: "#FFC857", media: "#8EC5FF", baja: "#A8E6C3" };

/* las notas del caos: x e y en %, giro en grados */
export const notes: { id: string; title: L; cat: L; due: L; h: number; pri: Pri; x: number; y: number; r: number }[] = [
  { id: "t1", title: l("Entrega final de Ingeniería de Software", "Software Engineering final delivery"), cat: l("Académico", "Academic"), due: l("vence el 11", "due the 11th"), h: 6, pri: "urgente", x: 6, y: 8, r: -5 },
  { id: "t10", title: l("Enviar CV a la pasantía", "Send CV for the internship"), cat: l("Trabajo", "Work"), due: l("¡atrasada!", "overdue!"), h: 1, pri: "urgente", x: 40, y: 2, r: 4 },
  { id: "t2", title: l("Estudiar para examen de Bases de Datos", "Study for the Databases exam"), cat: l("Académico", "Academic"), due: l("vence el 10", "due the 10th"), h: 5, pri: "alta", x: 66, y: 12, r: -3 },
  { id: "t4", title: l("Reunión con el equipo de Rumbo", "Rumbo team meeting"), cat: l("Trabajo", "Work"), due: l("vence el 8", "due the 8th"), h: 2, pri: "alta", x: 20, y: 36, r: 6 },
  { id: "t3", title: l("Informe de Estadística", "Statistics report"), cat: l("Académico", "Academic"), due: l("vence el 13", "due the 13th"), h: 3, pri: "media", x: 52, y: 38, r: -6 },
  { id: "t7", title: l("Leer capítulo 7 de Redes", "Read Networks chapter 7"), cat: l("Académico", "Academic"), due: l("vence el 14", "due the 14th"), h: 2, pri: "media", x: 76, y: 46, r: 3 },
  { id: "t6", title: l("Correr 5 km", "Run 5 km"), cat: l("Salud", "Health"), due: l("vence el 12", "due the 12th"), h: 1, pri: "baja", x: 4, y: 62, r: -4 },
  { id: "t8", title: l("Comprar regalos de diciembre", "Buy December gifts"), cat: l("Personal", "Personal"), due: l("vence el 15", "due the 15th"), h: 2, pri: "baja", x: 36, y: 66, r: 5 },
];

/* el plan que propone el agente: día 0 = lunes, horas decimales */
export const blocks: { id: string; title: L; day: number; s: number; e: number; pri: Pri }[] = [
  { id: "b1", title: l("Enviar CV", "Send CV"), day: 0, s: 7, e: 8, pri: "urgente" },
  { id: "b2", title: l("Entrega final", "Final delivery"), day: 0, s: 18, e: 20, pri: "urgente" },
  { id: "b3", title: l("Reunión Rumbo", "Rumbo meeting"), day: 1, s: 13, e: 15, pri: "alta" },
  { id: "b4", title: l("Entrega final", "Final delivery"), day: 1, s: 19, e: 21, pri: "urgente" },
  { id: "b5", title: l("Bases de Datos", "Databases"), day: 2, s: 8, e: 10, pri: "alta" },
  { id: "b6", title: l("Bases de Datos", "Databases"), day: 2, s: 10, e: 12, pri: "alta" },
  { id: "b7", title: l("Entrega final", "Final delivery"), day: 2, s: 18.5, e: 20.5, pri: "urgente" },
  { id: "b8", title: l("Bases de Datos", "Databases"), day: 3, s: 14, e: 15, pri: "alta" },
  { id: "b9", title: l("Correr 5 km", "Run 5 km"), day: 3, s: 16, e: 17, pri: "baja" },
  { id: "b10", title: l("Estadística", "Statistics"), day: 4, s: 9, e: 12, pri: "media" },
  { id: "b11", title: l("Redes cap. 7", "Networks ch. 7"), day: 5, s: 9, e: 11, pri: "media" },
  { id: "b12", title: l("Regalos", "Gifts"), day: 5, s: 12, e: 14, pri: "baja" },
];
export const days = [l("Lun", "Mon"), l("Mar", "Tue"), l("Mié", "Wed"), l("Jue", "Thu"), l("Vie", "Fri"), l("Sáb", "Sat"), l("Dom", "Sun")];
export const H0 = 7, H1 = 21;

/* alertas del agente, ancladas a un bloque */
export const pins: { on: string; level: "critico" | "advertencia"; text: L }[] = [
  { on: "b1", level: "critico", text: l("Ya está atrasada", "Already overdue") },
  { on: "b7", level: "advertencia", text: l("Poco margen", "Tight margin") },
];

export const justification = l(
  "Ordené las tareas por fecha límite y prioridad: primero lo vencido y lo urgente, luego los exámenes y entregas, y al final lo personal. Dividí las tareas largas en sesiones de máximo 2 horas.",
  "I ordered tasks by deadline and priority: overdue and urgent first, then exams and deliverables, personal last. Long tasks are split into sessions of at most 2 hours.",
);

export const history: { v: number; when: L; action: "generado" | "editado" | "rechazado"; note?: L }[] = [
  { v: 1, when: l("30 nov · 8:55 p. m.", "Nov 30 · 8:55 pm"), action: "generado" },
  { v: 1, when: l("30 nov · 9:10 p. m.", "Nov 30 · 9:10 pm"), action: "editado", note: l("Moví el repaso de Bases de Datos al martes.", "Moved the Databases review to Tuesday.") },
  { v: 2, when: l("5 dic · 6:30 p. m.", "Dec 5 · 6:30 pm"), action: "generado" },
  { v: 2, when: l("5 dic · 6:40 p. m.", "Dec 5 · 6:40 pm"), action: "rechazado", note: l("El jueves quedó muy cargado.", "Thursday ended up too packed.") },
  { v: 3, when: l("6 dic · 8:15 p. m.", "Dec 6 · 8:15 pm"), action: "generado" },
];

export const reel = [
  { file: "tareas", path: "/app/plan" }, { file: "plan-calendario", path: "/app/plan" }, { file: "plan-kanban", path: "/app/plan" },
  { file: "panel", path: "/app" }, { file: "disponibilidad", path: "/app/disponibilidad" }, { file: "historial", path: "/app/historial" },
];

export const copy = {
  es: {
    kicker: "Proyecto de equipo · 2026", hero1: "Diez tareas.", hero2: "Siete días.", hero3: "Cero idea por dónde empezar.",
    heroHint: "Arrastra las notas. Así empieza cualquier semana de entregas.", scroll: "Baja", sort: "Que el agente ordene", unsort: "Volver al caos", badge: "Semana de entregas",
    s2k: "El agente propone", s2: ["Ordena por fecha y prioridad", "Parte lo largo en sesiones de 2 h", "Respeta tu tiempo libre real"], viable: "Viable con ajustes",
    s3k: "Tú decides", s3: "La propuesta nunca se aplica sola.", s3p: "El agente argumenta y avisa de los riesgos. La decisión es tuya.", just: "Justificación",
    approve: "Aprobar", edit: "Editar", reject: "Rechazar", again: "Pedir otra versión", version: "Versión", stamps: { aprobado: "APROBADO", editado: "EDITADO", rechazado: "RECHAZADO" } as Record<string, string>,
    tape: "Registro", you: "Tú", agent: "Agente", pending: "Esperando tu decisión…",
    s4k: "Deja rastro", s4: "Cada versión y cada decisión queda registrada.", actions: { generado: "Generado", editado: "Editado", rechazado: "Rechazado" } as Record<string, string>,
    s5k: "La app real", s5: "Capturas con datos de ejemplo.",
    s6k: "Cierre de semana", s6: "Hecho, con revisión humana.", visit: "Ver el repositorio",
  },
  en: {
    kicker: "Team project · 2026", hero1: "Ten tasks.", hero2: "Seven days.", hero3: "No idea where to start.",
    heroHint: "Drag the notes around. This is how every deadline week begins.", scroll: "Scroll", sort: "Let the agent sort it", unsort: "Back to chaos", badge: "Deadline week",
    s2k: "The agent proposes", s2: ["Orders by deadline and priority", "Splits long work into 2 h sessions", "Respects your real free time"], viable: "Viable with adjustments",
    s3k: "You decide", s3: "The proposal is never applied on its own.", s3p: "The agent explains itself and flags the risks. The decision is yours.", just: "Rationale",
    approve: "Approve", edit: "Edit", reject: "Reject", again: "Ask for another version", version: "Version", stamps: { aprobado: "APPROVED", editado: "EDITED", rechazado: "REJECTED" } as Record<string, string>,
    tape: "Log", you: "You", agent: "Agent", pending: "Waiting for your decision…",
    s4k: "Leaves a trail", s4: "Every version and every decision is recorded.", actions: { generado: "Generated", editado: "Edited", rechazado: "Rejected" } as Record<string, string>,
    s5k: "The real app", s5: "Screenshots use sample data.",
    s6k: "Week wrap-up", s6: "Done, with a human in the loop.", visit: "See the repository",
  },
};

export const facts: [string, L][] = [
  ["3", l("vistas del plan", "plan views")], ["4", l("secciones", "sections")], ["5", l("estados de tarea", "task statuses")], ["100%", l("revisable", "reviewable")],
];
