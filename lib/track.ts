/* Eventos de analítica (Umami). Si no hay script (desarrollo, sin NEXT_PUBLIC_UMAMI_ID o dentro del iPhone), no hace nada.
   Nombres cortos y en español: así se leen en el panel de Umami. */
type Data = Record<string, string | number | boolean>;
declare global { interface Window { umami?: { track: (name: string, data?: Data) => void } } }

export function track(name: string, data?: Data) {
  try { window.umami?.track(name, data); } catch { /* la analítica nunca debe romper la página */ }
}

/* segundos desde que empezó a cargar la página */
export const since = () => Math.round(performance.now() / 100) / 10;
