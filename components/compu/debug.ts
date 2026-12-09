/* modo depuración: abre la página con ?debug (o localStorage.debug = "1") y mira la consola.
   Cada línea lleva los ms desde que empezó a cargar la página, y las fases quedan marcadas en la pestaña Performance */

export const DEBUG = typeof window !== "undefined" && (new URLSearchParams(location.search).has("debug") || localStorage.getItem("debug") === "1");

/* panel en pantalla: en el celular no hay consola a la mano, así que los logs también se dibujan encima de la página.
   No bloquea los toques (solo el botón "copiar"), y se puede pegar el texto completo para analizarlo */
const lines: string[] = [];
let panel: HTMLPreElement | null = null;
const text = (args: unknown[]) => args.map((a) => { if (typeof a === "string") return a; try { return JSON.stringify(a); } catch { return String(a); } }).join(" ");
function show(line: string, bad: boolean) {
  lines.push(line);
  if (typeof document === "undefined" || !document.body) return;
  if (!panel) {
    const box = document.createElement("div");
    box.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:2147483647;pointer-events:none;font:10px/1.35 ui-monospace,Menlo,monospace";
    panel = document.createElement("pre");
    panel.style.cssText = "margin:0;max-height:38vh;overflow:hidden;padding:6px 8px;background:rgba(0,0,0,.72);color:#fff;white-space:pre-wrap;word-break:break-word";
    const btn = document.createElement("button");
    btn.textContent = "copiar logs";
    btn.style.cssText = "pointer-events:auto;position:absolute;right:6px;top:-26px;padding:4px 10px;border:0;border-radius:8px;background:#d9729d;color:#fff;font:600 11px system-ui";
    btn.onclick = () => { const all = lines.join("\n"); (navigator.clipboard?.writeText(all) ?? Promise.reject()).then(() => { btn.textContent = "¡copiado!"; }, () => { const t = document.createElement("textarea"); t.value = all; document.body.append(t); t.select(); try { document.execCommand("copy"); btn.textContent = "¡copiado!"; } catch { btn.textContent = "no se pudo"; } t.remove(); }); setTimeout(() => { btn.textContent = "copiar logs"; }, 1500); };
    box.append(btn, panel); document.body.append(box);
  }
  const row = document.createElement("div"); row.textContent = line; if (bad) row.style.color = "#ffd166";
  panel.append(row);
  while (panel.childElementCount > 40) panel.firstElementChild!.remove(); // el panel solo muestra lo último; "copiar" lleva todo
  panel.scrollTop = panel.scrollHeight;
}

export function log(...args: unknown[]) {
  if (!DEBUG) return;
  const t = `[compu ${performance.now().toFixed(0)}ms]`;
  console.log(`%c${t}`, "color:#d9729d;font-weight:bold", ...args);
  show(`${t} ${text(args)}`, false);
}

export function warn(...args: unknown[]) {
  if (!DEBUG) return;
  const t = `[compu ${performance.now().toFixed(0)}ms]`;
  console.warn(t, ...args);
  show(`${t} ⚠ ${text(args)}`, true);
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

