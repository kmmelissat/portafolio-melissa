/* Nubes de puntos para la escultura y sus transformaciones. Solo corre en el navegador. */
const rnd = (a = 1) => (Math.random() - 0.5) * 2 * a;

function fill(n: number, at: (i: number) => [number, number, number]) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) out.set(at(i), i * 3);
  return out;
}

/* Muestrea los píxeles de un texto dibujado en un canvas 2D */
export function textShape(n: number, text: string, width: number, font: string) {
  const c = document.createElement("canvas"); c.width = 900; c.height = 400;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  let px = 300;
  g.font = `700 ${px}px ${font}`;
  px = Math.min(300, (px * 860) / g.measureText(text).width);
  g.font = `700 ${px}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
  g.fillText(text, 450, 200);
  const d = g.getImageData(0, 0, 900, 400).data, pts: number[] = [];
  for (let y = 0; y < 400; y += 2) for (let x = 0; x < 900; x += 2) if (d[(y * 900 + x) * 4 + 3] > 128) pts.push(x, y);
  const xs = pts.filter((_, i) => i % 2 === 0), min = Math.min(...xs), max = Math.max(...xs), k = width / (max - min);
  return fill(n, () => {
    const j = Math.floor(Math.random() * (pts.length / 2)) * 2;
    return [(pts[j] - (min + max) / 2) * k + rnd(0.012), (200 - pts[j + 1]) * k + rnd(0.012), rnd(0.22)];
  });
}

/* Escultura: nudo toroidal con volumen */
export function knot(n: number) {
  const curve = (t: number) => { const r = 1.45 + 0.62 * Math.cos(3 * t); return [r * Math.cos(2 * t), r * Math.sin(2 * t), 0.8 * Math.sin(3 * t)]; };
  return fill(n, () => {
    const t = Math.random() * Math.PI * 2, a = curve(t), b = curve(t + 0.01);
    const T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), N = norm(cross(T, [0, 0, 1])), B = cross(T, N);
    const u = Math.random() * Math.PI * 2, ridge = 1 + 0.28 * Math.sin(u * 3 + t * 9);
    const r = 0.4 * ridge * (Math.random() < 0.8 ? 1 : Math.sqrt(Math.random()));
    return [0, 1, 2].map((k) => a[k] + (N[k] * Math.cos(u) + B[k] * Math.sin(u)) * r) as [number, number, number];
  });
}
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: number[]) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return a.map((v) => v / l); };

/* Gráfica de barras con línea de tendencia (decorativa, sin datos) */
export function chart(n: number) {
  const h = [1.1, 1.8, 1.45, 2.5, 3.1, 3.7];
  return fill(n, (i) => {
    const q = i % 10;
    if (q < 7) {
      const b = Math.floor(Math.random() * h.length), x = -1.9 + b * 0.76, face = Math.random();
      let px = rnd(0.24), py = Math.random() * h[b], pz = rnd(0.24);
      if (face < 0.45) px = Math.sign(px) * 0.24; else if (face < 0.9) pz = Math.sign(pz) * 0.24; else py = h[b];
      return [x + px, py - 1.9, pz];
    }
    if (q < 9) {
      const s = Math.random() * (h.length - 1), k = Math.min(Math.floor(s), h.length - 2), f = s - k;
      return [-1.9 + s * 0.76 + rnd(0.03), h[k] + (h[k + 1] - h[k]) * f - 1.35 + rnd(0.05), 0.45 + rnd(0.04)];
    }
    return [rnd(2.5), -1.95 + rnd(0.02), rnd(0.7)];
  });
}

/* Globo: meridianos, paralelos y una órbita */
export function globe(n: number) {
  const sph = (lat: number, lon: number, r: number): [number, number, number] => [r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.cos(lon)];
  return fill(n, (i) => {
    const q = i % 10, any = () => Math.random() * Math.PI * 2;
    if (q < 3) return sph(Math.asin(rnd()), any(), 2.05);
    if (q < 6) return sph(rnd(Math.PI / 2), (Math.floor(Math.random() * 18) * Math.PI) / 9, 2.07);
    if (q < 9) return sph(((Math.floor(Math.random() * 11) - 5) * Math.PI) / 12, any(), 2.07);
    const a = any(), r = 2.55 + rnd(0.04);
    return [r * Math.cos(a), r * Math.sin(a) * 0.28, r * Math.sin(a)];
  });
}
