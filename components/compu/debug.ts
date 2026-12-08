/* modo depuración: abre la página con ?debug (o localStorage.debug = "1") y mira la consola.
   Cada línea lleva los ms desde que empezó a cargar la página, y las fases quedan marcadas en la pestaña Performance */

export const DEBUG = typeof window !== "undefined" && (new URLSearchParams(location.search).has("debug") || localStorage.getItem("debug") === "1");

export function log(...args: unknown[]) {
  if (!DEBUG) return;
  console.log(`%c[compu ${performance.now().toFixed(0)}ms]`, "color:#d9729d;font-weight:bold", ...args);
}

export function warn(...args: unknown[]) {
  if (!DEBUG) return;
  console.warn(`[compu ${performance.now().toFixed(0)}ms]`, ...args);
}

/* fase con nombre: log + marca en el panel Performance */
export function mark(name: string, extra?: unknown) {
  if (!DEBUG) return;
  performance.mark(`compu:${name}`);
  extra === undefined ? log(`▸ ${name}`) : log(`▸ ${name}`, extra);
}

/* mide cuánto tarda algo síncrono; solo avisa si pasa del umbral */
export function timed<T>(name: string, fn: () => T, over = 16): T {
  if (!DEBUG) return fn();
  const t = performance.now(), r = fn(), ms = performance.now() - t;
  if (ms > over) warn(`lento: ${name} tardó ${ms.toFixed(0)}ms`);
  return r;
}

/* vigilante: detecta congelamientos del hilo principal (tareas largas y huecos del reloj) */
let watching = false;
export function watch() {
  if (!DEBUG || watching) return;
  watching = true;
  log("modo debug activo", { cpu: navigator.hardwareConcurrency, ram: (navigator as Navigator & { deviceMemory?: number }).deviceMemory, dpr: devicePixelRatio, pantalla: `${innerWidth}x${innerHeight}` });
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (e.duration > 100) warn(`tarea larga: ${e.duration.toFixed(0)}ms bloqueando la página`, e);
    }).observe({ type: "longtask", buffered: true });
  } catch { /* Safari no tiene longtask */ }
  // si un intervalo de 100ms llega muy tarde, el hilo estuvo trabado
  let last = performance.now();
  setInterval(() => {
    const now = performance.now(), gap = now - last - 100;
    if (gap > 400) warn(`🧊 la página estuvo congelada ~${gap.toFixed(0)}ms`);
    last = now;
  }, 100);
}

