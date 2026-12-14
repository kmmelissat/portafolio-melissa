/* La pantalla del iPhone 3D: el mismo inicio que verás al abrirlo (fondo, widgets, apps y dock),
   dibujado en un canvas para que el acercamiento no "salte". Medidas = las del .os en celular (390 x 830). */
import { renderToStaticMarkup } from "react-dom/server";
import { projects, pending } from "@/lib/content";
import { wallpaper } from "./wallpaper";
import { Icon } from "./icons";

export const W = 390, H = 830, SCALE = 2;
const font = "-apple-system, 'SF Pro Text', 'SF Pro Display', sans-serif";
const ids = [...projects.map((p) => p.slug), ...pending.map((p) => p.slug)];
const names: Record<string, string> = { ...Object.fromEntries(projects.map((p) => [p.slug, p.name])), ...Object.fromEntries(pending.map((p) => [p.slug, p.name])), vogue: "Vogue", espino: "El Espino", cicd: "CI/CD" };
names.vogue = "Vogue"; names.espino = "El Espino";
/* el dock del iPhone lleva 4 apps, como iOS; "apps" solo se dibuja en la laptop */
const dock = ["about", "cv", "lab", "contact"], extra = ["apps", "finder", "trash"];

export type Assets = { wall?: HTMLImageElement; cover?: HTMLImageElement; icons: Record<string, HTMLImageElement> };

const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const dataUrl = (b: Blob) => new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.readAsDataURL(b); });

/* los íconos son SVG de React: se pasan a imagen (con sus PNG/SVG internos embebidos, porque una imagen no puede pedir archivos) */
async function icon(id: string) {
  let svg = renderToStaticMarkup(<Icon id={id} />);
  for (const href of new Set([...svg.matchAll(/href="(\/compu\/icons\/[^"]+)"/g)].map((m) => m[1]))) {
    const url = await dataUrl(await (await fetch(href)).blob());
    svg = svg.split(`href="${href}"`).join(`href="${url}"`);
  }
  svg = svg.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" `);
  return load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
}

/* la laptop y el iPhone piden lo mismo: se procesa una sola vez */
let assets: Promise<Assets> | undefined;
export const loadAssets = () => (assets ??= loadAll());
async function loadAll(): Promise<Assets> {
  const all = [...ids, ...dock, ...extra];
  const [wall, cover, ...imgs] = await Promise.all([load(wallpaper).catch(() => undefined), load("/compu/red.jpg").catch(() => undefined), ...all.map((id) => icon(id).catch(() => undefined))]);
  const icons: Assets["icons"] = {};
  all.forEach((id, i) => { if (imgs[i]) icons[id] = imgs[i]!; });
  return { wall, cover, icons };
}

const round = (x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) => { x.beginPath(); x.roundRect(a, b, w, h, r); };


/* widgets: tarjetas de 164 x 164, iguales en el celular y en la laptop */
function calendar(x: CanvasRenderingContext2D, now: Date, ox: number, top: number) {
  x.fillStyle = "#fff"; round(x, ox, top, 164, 164, 22); x.fill();
  x.textBaseline = "middle"; x.textAlign = "left"; x.fillStyle = "#ff3b30"; x.font = `700 11px ${font}`; x.fillText(now.toLocaleDateString("es", { month: "long" }).toUpperCase(), ox + 11, top + 22);
  const y0 = now.getFullYear(), m0 = now.getMonth(), blanks = (new Date(y0, m0, 1).getDay() + 6) % 7, days = new Date(y0, m0 + 1, 0).getDate();
  x.textAlign = "center"; x.font = `600 10px ${font}`;
  "LMMJVSD".split("").forEach((d, i) => { x.fillStyle = i > 4 ? "#8e8e93" : "#1d1d1f"; x.fillText(d, ox + 11 + (i + 0.5) * 20.4, top + 46); });
  x.font = `500 11px ${font}`;
  for (let d = 1; d <= days; d++) {
    const n = blanks + d - 1, cx = ox + 11 + (n % 7 + 0.5) * 20.4, cy = top + 65 + Math.floor(n / 7) * 19;
    if (d === now.getDate()) { x.fillStyle = "#ff3b30"; x.beginPath(); x.arc(cx, cy, 9, 0, 7); x.fill(); x.fillStyle = "#fff"; } else x.fillStyle = "#1d1d1f";
    x.fillText(String(d), cx, cy);
  }
}
function weather(x: CanvasRenderingContext2D, ox: number, top: number) {
  const sky = x.createLinearGradient(0, top, 0, top + 164); sky.addColorStop(0, "#2d6cb5"); sky.addColorStop(1, "#6da6dc");
  x.fillStyle = sky; round(x, ox, top, 164, 164, 22); x.fill();
  x.fillStyle = "#fff"; x.textBaseline = "middle"; x.textAlign = "left"; x.font = `600 13px ${font}`; x.fillText("San Salvador ➤", ox + 16, top + 24);
  x.font = `300 46px ${font}`; x.fillText("--°", ox + 16, top + 66); x.font = `500 15px ${font}`; x.fillText("⛅", ox + 16, top + 118); x.font = `500 12px ${font}`; x.fillText("Cargando", ox + 16, top + 140);
}
function music(x: CanvasRenderingContext2D, a: Assets, ox: number, top: number) {
  const g = x.createLinearGradient(ox, top, ox + 164, top + 164); g.addColorStop(0, "#9c4a50"); g.addColorStop(1, "#5c2b31");
  x.fillStyle = g; round(x, ox, top, 164, 164, 22); x.fill();
  if (a.cover) { x.save(); round(x, ox + 16, top + 15, 70, 70, 9); x.clip(); x.drawImage(a.cover, ox + 16, top + 15, 70, 70); x.restore(); }
  x.fillStyle = "#fff"; x.textBaseline = "middle"; x.textAlign = "left";
  x.globalAlpha = 0.65; x.font = `600 10px ${font}`; x.fillText("ESCUCHANDO", ox + 16, top + 107); x.globalAlpha = 0.75; x.font = `400 13px ${font}`; x.fillText("Taylor Swift", ox + 16, top + 141);
  x.globalAlpha = 1; x.font = `600 15px ${font}`; x.fillText("Red", ox + 16, top + 124);
}

export function paint(x: CanvasRenderingContext2D, a: Assets) {
  const now = new Date();
  x.save();
  round(x, 0, 0, W, H, 62); x.clip();
  /* el mismo fondo que la laptop */
  if (a.wall) { const k = Math.max(W / a.wall.width, H / a.wall.height), w = a.wall.width * k, h = a.wall.height * k; x.drawImage(a.wall, (W - w) / 2, (H - h) / 2, w, h); }
  else { x.fillStyle = "#fbfbfa"; x.fillRect(0, 0, W, H); }

  /* barra de estado */
  x.fillStyle = "#1d1d1f"; x.textBaseline = "middle"; x.textAlign = "left"; x.font = `600 16px ${font}`;
  x.font = `600 17px ${font}`; x.fillText(now.toLocaleTimeString("es", { hour: "numeric", minute: "2-digit" }), 38, 30);
  [[0, 8], [5, 5.5], [10, 3], [15, 0]].forEach(([dx, dy]) => { round(x, 272 + dx, 24 + dy, 3, 12 - dy, 1); x.fill(); });
  x.strokeStyle = "#1d1d1f";
  x.lineWidth = 2.1; x.lineCap = "round"; x.beginPath(); x.arc(316, 33, 11, -2.4, -0.74); x.moveTo(321.5, 31); x.arc(316, 33.5, 7, -2.3, -0.84); x.stroke(); x.beginPath(); x.arc(316, 32, 1.2, 0, 7); x.fill();
  x.globalAlpha = 0.5; x.lineWidth = 1; round(x, 336, 21.5, 24, 12, 3.5); x.stroke(); x.globalAlpha = 1; round(x, 338, 23.5, 17, 8, 2); x.fill();
  x.fillStyle = "#050506"; round(x, 135, 11, 120, 34, 17); x.fill();

  /* widget de música 2x2; 4 apps suben a su lado (cuadrícula de 4 columnas, filas de 102, como el .home del celular) */
  music(x, a, 27, 60);

  /* apps: 4 columnas */
  const label = (t: string, cx: number, cy: number) => { x.save(); x.shadowColor = "transparent"; x.shadowBlur = 6; x.shadowOffsetY = 1; x.fillStyle = "#1d1d1f"; x.textAlign = "center"; x.font = `600 12px ${font}`; x.fillText(t, cx, cy); x.restore(); };
  const tile = (id: string, cx: number, cy: number) => {
    x.save(); x.shadowColor = "#12062866"; x.shadowBlur = 8; x.shadowOffsetY = 6;
    if (a.icons[id]) x.drawImage(a.icons[id], cx - 30, cy, 60, 60); else { x.fillStyle = "#ffffff55"; round(x, cx - 30, cy, 60, 60, 14); x.fill(); }
    x.restore();
  };
  ids.forEach((id, i) => {
    const j = i - 4, col = i < 4 ? 2 + (i % 2) : j % 4, row = i < 4 ? Math.floor(i / 2) : 2 + Math.floor(j / 4);
    const cx = 24 + (col + 0.5) * 85.5, cy = 60 + row * 102; tile(id, cx, cy); label(names[id], cx, cy + 60 + 5 + 7);
  });

  /* dock */
  x.fillStyle = "#0000000d"; round(x, 14, 722, 362, 82, 32); x.fill(); x.strokeStyle = "#0000001a"; x.lineWidth = 0.5; x.stroke();
  dock.forEach((id, i) => tile(id, 14 + 8 + ((346 - 60 * dock.length) / dock.length) * (i + 0.5) + 60 * i + 30, 733));

  /* barra de inicio */
  x.fillStyle = "#1d1d1f"; round(x, 128, 817, 134, 5, 3); x.fill();
  x.restore();
}

/* La pantalla de la laptop 3D: el mismo escritorio que aparece al abrirla (1170 x 756, medidas del .os en una vista de 1440 x 900) */
export const LW = 1170, LH = 756;
export function paintLaptop(x: CanvasRenderingContext2D, a: Assets) {
  const now = new Date();
  if (a.wall) { const k = Math.max(LW / a.wall.width, LH / a.wall.height), w = a.wall.width * k, h = a.wall.height * k; x.drawImage(a.wall, (LW - w) / 2, (LH - h) / 2, w, h); }
  else { x.fillStyle = "#fbfbfa"; x.fillRect(0, 0, LW, LH); }
  x.fillStyle = "#ffffffcc"; x.fillRect(0, 0, LW, 32);
  x.fillStyle = "#1d1d1f"; x.textBaseline = "middle"; x.textAlign = "left";
  x.font = `500 13px ${font}`; x.fillText("\uF8FF", 20, 17); x.font = `700 13px ${font}`; x.fillText("Finder", 56, 17);
  x.font = `500 13px ${font}`; [["Archivo", 117], ["Edición", 183], ["Visualización", 249], ["Ir", 350]].forEach(([t, px]) => x.fillText(t as string, px as number, 17));
  x.textAlign = "right"; x.fillText(now.toLocaleDateString("es", { weekday: "short", day: "numeric", month: "short" }).replace(/[.,]/g, "") + " " + now.toLocaleTimeString("es", { hour: "numeric", minute: "2-digit" }), 1153, 17);
  x.strokeStyle = "#1d1d1f"; x.lineWidth = 1.2; round(x, 1018, 9, 22, 16, 4); x.stroke(); x.textAlign = "center"; x.font = `700 10px ${font}`; x.fillText("ES", 1029, 17);
  x.globalAlpha = 0.5; round(x, 872, 11, 24, 12, 3.5); x.stroke(); x.globalAlpha = 1; round(x, 874, 13, 17, 8, 2); x.fill();
  x.lineWidth = 2; x.lineCap = "round"; x.beginPath(); x.arc(924, 21, 10, -2.4, -0.74); x.stroke(); x.beginPath(); x.arc(959, 16, 5, 0, 7); x.moveTo(963, 20); x.lineTo(967, 24); x.stroke();
  x.fillStyle = "#050506"; x.beginPath(); x.roundRect(LW * 0.45, 0, LW * 0.1, 27, [0, 0, 9, 9]); x.fill();

  music(x, a, 326, 155); weather(x, 504, 155); calendar(x, now, 682, 155);

  const tile = (id: string, cx: number, cy: number, size = 60) => {
    x.save(); x.shadowColor = "#12062866"; x.shadowBlur = 8; x.shadowOffsetY = 6;
    if (a.icons[id]) x.drawImage(a.icons[id], cx - size / 2, cy, size, size); else { x.fillStyle = "#ffffff55"; round(x, cx - size / 2, cy, size, size, 14); x.fill(); }
    x.restore();
  };
  ids.forEach((id, i) => {
    const cx = 362 + (i % 7) * 74.3, cy = 347 + Math.floor(i / 7) * 98;
    tile(id, cx, cy);
    x.save(); x.shadowColor = "transparent"; x.shadowBlur = 6; x.shadowOffsetY = 1; x.fillStyle = "#1d1d1f"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `600 12px ${font}`; x.fillText(names[id], cx, cy + 74, 70); x.restore();
  });

  x.fillStyle = "#0000000d"; round(x, 357, 670, 456, 76, 24); x.fill(); x.strokeStyle = "#0000001a"; x.lineWidth = 0.5; x.stroke();
  ["finder", "apps", "about", "cv", "lab", "contact"].forEach((id, i) => tile(id, 369 + 26 + i * 60, 681, 52));
  x.fillStyle = "#ffffff66"; x.fillRect(734, 682, 1, 52); tile("trash", 751 + 26, 681, 52);
}
