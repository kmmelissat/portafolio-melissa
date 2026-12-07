"use client";
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { useCanvas } from "./Room";

const lathe = (p: [number, number][], seg = 72) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg);

/* random con semilla: las texturas salen iguales en cada recarga */
function seeded(s: number) {
  return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* radio del líquido a cierta altura (cilindro de 0.212 abajo a 0.292 arriba) */
const liquidR = (y: number) => 0.212 + (0.292 - 0.212) * ((y - 0.025) / 0.8);

/* copete de crema: perfil escalonado + estrías de duya que giran al subir */
const CREAM: [number, number][] = [[0, 0.84], [0.29, 0.84], [0.3, 0.88], [0.285, 0.92], [0.25, 0.95], [0.235, 0.99], [0.19, 1.02], [0.165, 1.06], [0.11, 1.09], [0.07, 1.13], [0.03, 1.17], [0, 1.18]];
function creamR(y: number) {
  for (let i = 1; i < CREAM.length; i++) { const [r0, y0] = CREAM[i - 1], [r1, y1] = CREAM[i]; if (y <= y1 && y1 > y0) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); }
  return 0;
}
function cream() {
  const g = lathe(CREAM, 128), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x) + (y - 0.84) * 9;
    const k = 1 + 0.09 * Math.pow(Math.abs(Math.cos(a * 4)), 0.6) - 0.045;
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

/* caramelo que sigue la superficie de la crema */
function caramelSwirl() {
  const pts = Array.from({ length: 200 }, (_, i) => { const t = i / 199, y = 0.88 + 0.29 * t, a = t * Math.PI * 2 * 4.2, r = creamR(y) * 1.06 + 0.004; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.012, 12);
}

/* hilos de caramelo bajando por dentro del vaso */
function drips(rnd: () => number) {
  return Array.from({ length: 6 }, (_, k) => {
    const a0 = (k / 6) * Math.PI * 2 + rnd() * 0.5, end = 0.25 + rnd() * 0.35;
    const pts = Array.from({ length: 12 }, (_, i) => { const y = 0.83 - (0.83 - end) * (i / 11), a = a0 + Math.sin(i * 0.9 + k) * 0.05, r = liquidR(y) + 0.003; return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.007 + rnd() * 0.005, 8);
  });
}

/* mapa de normales con gotitas de condensación */
function condensation() {
  const rnd = seeded(7), w = 512, h = 512, c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d")!; x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const px = rnd() * w, py = rnd() * h, r = 1.5 + Math.pow(rnd(), 3) * 9;
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.beginPath(); x.ellipse(px, py, r, r * 1.15, 0, 0, 7); x.fill();
  }
  const src = x.getImageData(0, 0, w, h).data, out = x.createImageData(w, h), H = (i: number, j: number) => src[(((j + h) % h) * w + ((i + w) % w)) * 4] / 255;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = (H(i - 1, j) - H(i + 1, j)) * 2.5, dy = (H(i, j - 1) - H(i, j + 1)) * 2.5, l = Math.hypot(dx, dy, 1), o = (j * w + i) * 4;
    out.data[o] = ((dx / l) * 0.5 + 0.5) * 255; out.data[o + 1] = ((dy / l) * 0.5 + 0.5) * 255; out.data[o + 2] = ((1 / l) * 0.5 + 0.5) * 255; out.data[o + 3] = 255;
  }
  x.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.colorSpace = THREE.NoColorSpace;
  return t;
}

/* cubos de hielo pegados a la pared, asomando a través del vaso */
const ICE = [[0.3, 0.2, 0.4], [1.4, 0.38, 1.1], [2.5, 0.27, 2.3], [3.6, 0.55, 0.2], [4.6, 0.46, 1.7], [5.5, 0.66, 2.9], [0.9, 0.7, 0.8], [2.0, 0.6, 1.9]].map(([a, y, rot]) => {
  const r = liquidR(y) - 0.035;
  return { p: [Math.cos(a) * r, y, Math.sin(a) * r] as [number, number, number], rot: [rot, rot * 1.7, rot * 0.6] as [number, number, number] };
});

export default function Frappe() {
  /* café mezclado con hielo granizado, leche abajo */
  const drink = useCanvas(1024, 512, (x) => {
    const rnd = seeded(3);
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#d9a877"); g.addColorStop(0.5, "#b97f55"); g.addColorStop(1, "#e8c9a6");
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    x.filter = "blur(8px)";
    for (let i = 0; i < 150; i++) { x.fillStyle = i % 2 ? "rgba(255,238,215,.4)" : "rgba(110,62,35,.3)"; x.beginPath(); x.ellipse(rnd() * 1024, rnd() * 512, 8 + rnd() * 34, 5 + rnd() * 16, rnd() * 3, 0, 7); x.fill(); }
    x.filter = "blur(1px)";
    for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(255,248,236,${0.15 + rnd() * 0.35})`; x.beginPath(); x.ellipse(rnd() * 1024, rnd() * 512, 1 + rnd() * 3.5, 1 + rnd() * 2.5, rnd() * 3, 0, 7); x.fill(); }
    x.filter = "none";
  });
  const straw = useCanvas(64, 512, (x) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, 64, 512); x.fillStyle = "#ff5c9d";
    for (let y = -64; y < 576; y += 48) { x.beginPath(); x.moveTo(0, y); x.lineTo(64, y + 40); x.lineTo(64, y + 64); x.lineTo(0, y + 24); x.fill(); }
  });
  const label = useCanvas(256, 256, (x) => {
    x.fillStyle = "#fff6f8"; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill();
    x.strokeStyle = "#ef4f8e"; x.lineWidth = 9; x.beginPath(); x.arc(128, 128, 104, 0, 7); x.stroke();
    x.fillStyle = "#ef4f8e"; x.textAlign = "center"; x.font = "italic 72px Georgia, serif"; x.fillText("Meli", 128, 138); x.font = "52px Georgia, serif"; x.fillText("♡", 128, 196);
  });
  const g = useMemo(() => ({
    liquid: new THREE.CylinderGeometry(0.292, 0.212, 0.8, 72, 1),
    cup: lathe([[0, 0], [0.22, 0], [0.232, 0.015], [0.32, 0.9]]),
    dome: lathe(Array.from({ length: 20 }, (_, i) => { const a = (i / 19) * 1.32; return [0.325 * Math.cos(a), 0.92 + 0.27 * Math.sin(a)] as [number, number]; })),
    cream: cream(),
    caramel: caramelSwirl(),
    drips: drips(seeded(11)),
    straw: new THREE.CylinderGeometry(0.032, 0.032, 1.35, 24),
    wet: condensation(),
  }), []);
  const plastic = <meshPhysicalMaterial color="#ffffff" transmission={1} thickness={0.03} ior={1.45} roughness={0.06} clearcoat={1} clearcoatRoughness={0.05} normalMap={g.wet} normalScale={new THREE.Vector2(0.6, 0.6)} envMapIntensity={2} side={THREE.DoubleSide} />;
  const caramel = <meshPhysicalMaterial color="#b8691c" roughness={0.18} clearcoat={1} />;
  return (
    <group position={[-2.2, 0.005, 1.4]} scale={0.95}>
      <mesh geometry={g.liquid} position={[0, 0.425, 0]}><meshStandardMaterial map={drink} roughness={0.38} /></mesh>
      {ICE.map((c, i) => <RoundedBox key={i} args={[0.1, 0.1, 0.1]} radius={0.022} smoothness={3} position={c.p} rotation={c.rot}><meshPhysicalMaterial color="#f4fbff" transmission={0.9} thickness={0.1} ior={1.31} roughness={0.12} /></RoundedBox>)}
      {g.drips.map((d, i) => <mesh key={i} geometry={d}>{caramel}</mesh>)}
      <mesh geometry={g.cup}>{plastic}</mesh>
      {[0.12, 0.62].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.232 + 0.0994 * (y - 0.015), 0.005, 8, 80]} /><meshPhysicalMaterial color="#ffffff" transmission={1} roughness={0.05} thickness={0.01} /></mesh>)}
      <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.322, 0.018, 16, 80]} /><meshPhysicalMaterial color="#ffffff" transparent opacity={0.65} roughness={0.08} clearcoat={1} /></mesh>
      <mesh geometry={g.cream}><meshPhysicalMaterial color="#fffaf1" roughness={0.55} sheen={0.5} sheenColor="#ffffff" /></mesh>
      <mesh geometry={g.caramel}>{caramel}</mesh>
      <mesh geometry={g.dome}>{plastic}</mesh>
      {/* aro donde entra el popote */}
      <mesh position={[0.115, 1.172, -0.01]} rotation={[Math.PI / 2 + 0.05, 0.38, 0]}><torusGeometry args={[0.045, 0.008, 10, 40]} /><meshPhysicalMaterial color="#ffffff" transparent opacity={0.7} roughness={0.08} clearcoat={1} /></mesh>
      <mesh geometry={g.straw} position={[0.07, 0.94, -0.02]} rotation={[0.05, 0, -0.18]}><meshPhysicalMaterial map={straw} roughness={0.25} clearcoat={1} /></mesh>
      {/* etiqueta curva sobre el vaso, mirando a la cámara */}
      <mesh position={[0, 0.43, 0]}><cylinderGeometry args={[0.2985, 0.2625, 0.3, 40, 1, true, -0.24, 1.05]} /><meshStandardMaterial map={label} transparent alphaTest={0.5} roughness={0.5} /></mesh>
    </group>
  );
}
