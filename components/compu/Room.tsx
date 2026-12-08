"use client";
import { timed } from "./debug";
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

export function useCanvas(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    timed(`textura ${w}x${h}`, () => draw(c.getContext("2d")!));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
    return t;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

/* dibuja muchas figuras desenfocadas con UN solo desenfoque: poner x.filter = "blur()" antes de cada figura
   hace que Chrome procese cada una como una pasada aparte en la GPU (1.500 figuras congelaban la página ~2 s) */
export function blurred(x: CanvasRenderingContext2D, px: number, draw: (l: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas"); c.width = x.canvas.width; c.height = x.canvas.height;
  draw(c.getContext("2d")!);
  x.save(); x.filter = `blur(${px}px)`; x.drawImage(c, 0, 0); x.restore();
}

/* grano para que las superficies no se vean de plástico liso */
export function grain(x: CanvasRenderingContext2D, w: number, h: number, n: number, a: number) {
  // un solo trazo por color: miles de fillRect con cambio de color congelaban la carga
  for (const c of [`rgba(255,255,255,${a})`, `rgba(110,50,70,${a})`]) {
    x.beginPath();
    for (let i = 0; i < n / 2; i++) x.rect(Math.random() * w, Math.random() * h, 2, 2);
    x.fillStyle = c; x.fill();
  }
}

const Mat = ({ c, r = 0.7, m = 0 }: { c: string; r?: number; m?: number }) => <meshStandardMaterial color={c} roughness={r} metalness={m} />;

function painting(x: CanvasRenderingContext2D, colors: string[]) {
  x.fillStyle = colors[0]; x.fillRect(0, 0, 400, 500);
  for (let i = 0; i < 90; i++) {
    x.strokeStyle = colors[1 + (i % (colors.length - 1))]; x.globalAlpha = 0.55; x.lineWidth = 12 + Math.random() * 46; x.lineCap = "round";
    const a = Math.random() * 400, b = 90 + Math.random() * 400;
    x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 60, b - 70 * Math.random(), a + 40 + Math.random() * 90, b + Math.random() * 40 - 20); x.stroke();
  }
  x.globalAlpha = 1; grain(x, 400, 500, 5000, 0.12);
}

function Painting({ at, size, colors }: { at: [number, number, number]; size: [number, number]; colors: string[] }) {
  const t = useCanvas(400, 500, (x) => painting(x, colors));
  return (
    <group position={at}>
      <RoundedBox args={[size[0] + 0.16, size[1] + 0.16, 0.12]} radius={0.025}><Mat c="#c79a6b" r={0.45} /></RoundedBox>
      <mesh position={[0, 0, 0.065]}><planeGeometry args={size} /><meshStandardMaterial map={t} roughness={0.85} /></mesh>
    </group>
  );
}

function Window() {
  const sky = useCanvas(512, 600, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, "#8fb8ff"); g.addColorStop(0.55, "#ffc4d8"); g.addColorStop(1, "#ffd9a0");
    x.fillStyle = g; x.fillRect(0, 0, 512, 600);
    x.fillStyle = "#ffffffb0"; x.filter = "blur(14px)";
    [[120, 150, 90], [190, 130, 70], [380, 260, 100], [310, 280, 60]].forEach(([a, b, r]) => { x.beginPath(); x.ellipse(a, b, r, r * 0.42, 0, 0, 7); x.fill(); });
    x.filter = "blur(3px)"; x.fillStyle = "#8f6b9c";
    x.beginPath(); x.moveTo(0, 600); for (let i = 0; i <= 512; i += 32) x.lineTo(i, 505 + Math.sin(i / 55) * 34); x.lineTo(512, 600); x.fill();
  });
  return (
    <group position={[-4.1, 2.35, -4.42]}>
      <mesh><planeGeometry args={[2.8, 3.3]} /><meshBasicMaterial map={sky} toneMapped={false} /></mesh>
      {[[0, 1.7, 3.05, 0.13], [0, -1.7, 3.05, 0.13], [-1.46, 0, 0.13, 3.5], [1.46, 0, 0.13, 3.5], [0, 0, 0.07, 3.3], [0, 0.25, 2.8, 0.07]].map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0.06]}><boxGeometry args={[w, h, 0.12]} /><Mat c="#fffaf6" r={0.5} /></mesh>)}
      <mesh position={[0, -1.82, 0.22]}><boxGeometry args={[3.3, 0.12, 0.46]} /><Mat c="#fffaf6" /></mesh>
      {[-1, 1].map((s) => <group key={s} position={[s * 1.75, -0.25, 0.28]}>{Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[(i - 2) * 0.14, 0, (i % 2) * 0.07]}><cylinderGeometry args={[0.09, 0.15, 4.5, 20]} /><Mat c="#ffd7e4" r={0.95} /></mesh>)}</group>)}
      <mesh position={[0, 2.04, 0.3]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 4.5, 16]} /><Mat c="#d9b36c" r={0.25} m={0.9} /></mesh>
    </group>
  );
}

function Shelf() {
  const books = ["#f27aae", "#bfe0ff", "#fff3b8", "#c9b6ff", "#ffffff", "#ff9d7a", "#9fd8b4"];
  let x = -1.25;
  return (
    <group position={[4.3, 1.25, -4.2]}>
      <RoundedBox args={[3, 0.12, 0.65]} radius={0.04}><Mat c="#d6ab7e" r={0.55} /></RoundedBox>
      {books.map((c, i) => { const w = 0.13 + (i % 3) * 0.035, h = 0.62 + ((i * 7) % 4) * 0.09; x += w + 0.02; return <RoundedBox key={c} args={[w, h, 0.45]} radius={0.018} position={[x - w / 2, h / 2 + 0.06, 0]}><Mat c={c} /></RoundedBox>; })}
      {/* frasco con pinceles */}
      <group position={[0.8, 0.06, 0.05]}>
        <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.2, 0.18, 0.48, 32]} /><meshPhysicalMaterial color="#cfe8ff" roughness={0.08} transparent opacity={0.55} clearcoat={1} /></mesh>
        {["#ff5c9d", "#7fb8ff", "#ffc857", "#9b7bff", "#3fbf83"].map((c, i) => <group key={c} position={[(i - 2) * 0.055, 0.15, 0]} rotation={[(i % 2) * 0.12, 0, (2 - i) * 0.13]}><mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.018, 0.014, 0.75, 8]} /><Mat c="#e8c39a" /></mesh><mesh position={[0, 0.79, 0]} scale={[0.038, 0.1, 0.025]}><sphereGeometry args={[1, 16, 16]} /><Mat c={c} /></mesh></group>)}
      </group>
    </group>
  );
}

/* lambrín, moldura y zoclo en la pared del fondo y la lateral */
function Trim() {
  const paint = <meshPhysicalMaterial color="#fff4f2" roughness={0.45} clearcoat={0.3} />;
  const run = (len: number) => <>
    <mesh position={[0, -2.75, 0.02]}><planeGeometry args={[len, 1.55]} /><meshStandardMaterial color="#fbe3e8" roughness={0.6} /></mesh>
    {Array.from({ length: Math.floor(len / 1.6) }, (_, i) => <mesh key={i} position={[-len / 2 + 0.8 + i * 1.6, -2.75, 0.03]}><planeGeometry args={[1.25, 1.05]} /><meshStandardMaterial color="#f7d9e0" roughness={0.6} /></mesh>)}
    <mesh position={[0, -1.94, 0.05]}><boxGeometry args={[len, 0.1, 0.1]} />{paint}</mesh>
    <mesh position={[0, -3.4, 0.05]}><boxGeometry args={[len, 0.26, 0.08]} />{paint}</mesh>
  </>;
  return (
    <group>
      <group position={[0, 0, -4.5]}>{run(34)}</group>
      <group position={[-9, 0, 4.5]} rotation={[0, Math.PI / 2, 0]}>{run(18)}</group>
    </group>
  );
}

function Lights({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const pts = useMemo(() => Array.from({ length: 34 }, (_, i) => new THREE.Vector3(-8 + i * 0.49, 4.45 - Math.abs(Math.sin((i / 33) * Math.PI * 4)) * 0.5, -4.35)), []);
  const wire = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.012, 6), [pts]);
  const hit = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.18, 6), [pts]);
  return (
    <group onClick={(e) => { e.stopPropagation(); onToggle(); }} onPointerOver={() => { document.body.style.cursor = "pointer"; }} onPointerOut={() => { document.body.style.cursor = ""; }}>
      <mesh geometry={wire}><meshBasicMaterial color="#8a6b60" /></mesh>
      {/* zona de clic más ancha que el cable */}
      <mesh geometry={hit}><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
      {pts.map((p, i) => <mesh key={i} position={[p.x, p.y - 0.07, p.z]}><sphereGeometry args={[0.055, 12, 12]} /><meshBasicMaterial color={on ? [6, 4.2, 2.2] : "#d8cfc4"} toneMapped={!on} /></mesh>)}
      {/* siempre montadas (apagadas = intensidad 0): quitar o poner luces recompila todos los shaders */}
      {[-4, 0, 4].map((x) => <pointLight key={x} position={[x, 3.8, -3.7]} color="#ffbd80" intensity={on ? 2.5 : 0} distance={5} />)}
    </group>
  );
}

export default function Room({ lights, onLights }: { lights: boolean; onLights: () => void }) {
  /* papel tapiz: rayas suaves en dos rosas con florecitas en relieve */
  const wall = useCanvas(512, 512, (x) => {
    x.fillStyle = "#f6cdd6"; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) { x.fillStyle = "#f4c9d3"; x.fillRect(i * 64, 0, 22, 512); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
      const cx = i * 64 + 45, cy = j * 128 + (i % 2) * 64 + 32;
      x.fillStyle = "rgba(255,255,255,.28)"; for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; x.beginPath(); x.arc(cx + Math.cos(a) * 3.2, cy + Math.sin(a) * 3.2, 2.4, 0, 7); x.fill(); }
      x.fillStyle = "rgba(240,160,180,.5)"; x.beginPath(); x.arc(cx, cy, 1.6, 0, 7); x.fill();
    }
    grain(x, 512, 512, 9000, 0.045);
  }, [10, 5]);
  /* duela de roble: tablas con largo alterno, tono distinto por tabla, veta y juntas biseladas */
  const floor = useCanvas(1024, 1024, (x) => {
    const tones = ["#d8ab82", "#cfa077", "#e1b68e", "#c99a71", "#dcb089", "#d3a47b"];
    for (let i = 0; i < 8; i++) {
      let y = -((i * 397) % 512);
      while (y < 1024) {
        const len = 380 + ((i * 131 + y) % 260), tone = tones[(i * 3 + Math.abs(y)) % tones.length];
        x.fillStyle = tone; x.fillRect(i * 128, y, 128, len);
        // veta ondulada
        for (let j = 0; j < 9; j++) {
          x.strokeStyle = j % 3 ? "rgba(120,70,40,.08)" : "rgba(255,235,210,.1)"; x.lineWidth = 1 + (j % 3);
          const ox = i * 128 + 10 + j * 12; x.beginPath(); x.moveTo(ox, y); for (let k = 0; k <= len; k += 40) x.lineTo(ox + Math.sin((k + j * 50) / 90) * 4, y + k); x.stroke();
        }
        // nudo ocasional
        if ((i + y) % 3 === 0) { x.fillStyle = "rgba(110,65,35,.18)"; x.beginPath(); x.ellipse(i * 128 + 40 + (y % 50), y + len / 2, 5, 12, 0, 0, 7); x.fill(); }
        x.fillStyle = "#8e5f42"; x.fillRect(i * 128, y, 128, 2); x.fillStyle = "rgba(255,240,220,.35)"; x.fillRect(i * 128, y + 2, 128, 1);
        y += len;
      }
      x.fillStyle = "#8e5f42"; x.fillRect(i * 128, 0, 2, 1024); x.fillStyle = "rgba(255,240,220,.3)"; x.fillRect(i * 128 + 2, 0, 1, 1024);
    }
    grain(x, 1024, 1024, 16000, 0.04);
  }, [4, 3]);
  /* brillo irregular del barniz */
  const floorRough = useCanvas(512, 512, (x) => {
    x.fillStyle = "#8a8a8a"; x.fillRect(0, 0, 512, 512);
    blurred(x, 20, (l) => { for (let i = 0; i < 40; i++) { const v = 100 + ((i * 47) % 80); l.fillStyle = `rgb(${v},${v},${v})`; l.beginPath(); l.ellipse((i * 131) % 512, (i * 211) % 512, 60, 25, i, 0, 7); l.fill(); } });
  }, [4, 3]);
  const rug = useCanvas(512, 512, (x) => { x.fillStyle = "#fff3ee"; x.fillRect(0, 0, 512, 512); x.strokeStyle = "#f7a8c2"; x.lineWidth = 22; [220, 160, 100].forEach((r) => { x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); }); grain(x, 512, 512, 22000, 0.16); });
  return (
    <group>
      <mesh position={[0, 4, -4.5]}><planeGeometry args={[34, 18]} /><meshStandardMaterial map={wall} roughness={0.95} /></mesh>
      <mesh position={[-9, 4, 4.5]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[18, 18]} /><meshStandardMaterial map={wall} roughness={0.95} color="#fff2f4" /></mesh>
      <Trim />
      <mesh position={[0, -3.52, 3]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[34, 22]} /><meshPhysicalMaterial map={floor} roughnessMap={floorRough} roughness={0.85} clearcoat={0.35} clearcoatRoughness={0.25} /></mesh>
      <mesh position={[0, -3.49, 0.4]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[5.6, 64]} /><meshStandardMaterial map={rug} roughness={1} /></mesh>
      <Window />
      <Painting at={[2.25, 3.05, -4.4]} size={[1.15, 1.45]} colors={["#ffe9d6", "#ff7fab", "#ffb057", "#c9b6ff"]} />
      <Painting at={[3.85, 3.25, -4.4]} size={[1.4, 1.05]} colors={["#dcecff", "#6f9cff", "#b79cff", "#ffffff", "#ff9fc4"]} />
      <Painting at={[-1.55, 3.15, -4.4]} size={[0.95, 1.2]} colors={["#eaf6e4", "#5fae76", "#ffd966", "#ff8fb4"]} />
      <Shelf />
      <Lights on={lights} onToggle={onLights} />
    </group>
  );
}
