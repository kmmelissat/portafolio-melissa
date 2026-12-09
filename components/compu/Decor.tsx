"use client";
import { RoundedBox } from "./RoundedBox";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { grain, useCanvas } from "./Room";
import Plant from "./Plant";
import { usePlayer } from "./music";

const pointer = (set?: (v: boolean) => void) => ({
  onPointerOver: (e: { stopPropagation: () => void }) => { e.stopPropagation(); set?.(true); document.body.style.cursor = "pointer"; },
  onPointerOut: () => { set?.(false); document.body.style.cursor = ""; },
});

/* reloj de pared con la hora de verdad */
function Clock() {
  const h = useRef<THREE.Group>(null), m = useRef<THREE.Group>(null), s = useRef<THREE.Group>(null);
  const face = useCanvas(512, 512, (x) => {
    x.fillStyle = "#fffaf6"; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, big = i % 5 === 0;
      x.strokeStyle = big ? "#c0407c" : "#e9b9c9"; x.lineWidth = big ? 9 : 3; x.lineCap = "round";
      x.beginPath(); x.moveTo(256 + Math.sin(a) * (big ? 196 : 212), 256 - Math.cos(a) * (big ? 196 : 212)); x.lineTo(256 + Math.sin(a) * 226, 256 - Math.cos(a) * 226); x.stroke();
    }
    x.fillStyle = "#c0407c"; x.font = "italic 44px Georgia, serif"; x.textAlign = "center"; x.fillText("Meli", 256, 350);
  });
  useFrame(() => {
    const d = new Date(), sec = d.getSeconds() + d.getMilliseconds() / 1000, min = d.getMinutes() + sec / 60, hr = (d.getHours() % 12) + min / 60;
    s.current!.rotation.z = -(sec / 60) * Math.PI * 2; m.current!.rotation.z = -(min / 60) * Math.PI * 2; h.current!.rotation.z = -(hr / 12) * Math.PI * 2;
  });
  const hand = (len: number, w: number, c: string) => <mesh position={[0, len / 2 - 0.04, 0]}><boxGeometry args={[w, len, 0.01]} /><meshStandardMaterial color={c} roughness={0.4} metalness={0.4} /></mesh>;
  return (
    <group position={[0.55, 3.25, -4.42]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.48, 0.48, 0.1, 64]} /><meshPhysicalMaterial color="#e8c58a" metalness={0.95} roughness={0.2} clearcoat={1} /></mesh>
      <mesh position={[0, 0, 0.051]}><circleGeometry args={[0.43, 64]} /><meshStandardMaterial map={face} roughness={0.6} /></mesh>
      <group position={[0, 0, 0.06]}>
        <group ref={h}>{hand(0.22, 0.03, "#5a3b30")}</group>
        <group ref={m} position={[0, 0, 0.012]}>{hand(0.33, 0.02, "#5a3b30")}</group>
        <group ref={s} position={[0, 0, 0.024]}>{hand(0.37, 0.008, "#f27aae")}</group>
        <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.02, 16]} /><meshStandardMaterial color="#e8c58a" metalness={0.9} roughness={0.2} /></mesh>
      </group>
      {/* vidrio */}
      <mesh position={[0, 0, 0.1]}><circleGeometry args={[0.44, 64]} /><meshPhysicalMaterial color="#fff" transparent opacity={0.08} roughness={0.03} clearcoat={1} depthWrite={false} /></mesh>
    </group>
  );
}

/* letrero de neón con forma de corazón sobre acrílico. Clic = prender/apagar */
function Neon() {
  const { neon, toggleNeon } = usePlayer(), [hover, setHover] = useState(false);
  const tube = useMemo(() => {
    const pts = Array.from({ length: 120 }, (_, i) => { const t = (i / 120) * Math.PI * 2; return new THREE.Vector3(0.032 * 16 * Math.sin(t) ** 3, 0.032 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)), 0); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, 0.028, 12, true);
  }, []);
  return (
    <group position={[6.1, 2.75, -4.4]} onClick={(e) => { e.stopPropagation(); toggleNeon(); }} {...pointer(setHover)}>
      <RoundedBox args={[1.35, 1.25, 0.03]} radius={0.06}><meshPhysicalMaterial color="#ffffff" transparent opacity={hover ? 0.3 : 0.18} roughness={0.05} clearcoat={1} depthWrite={false} /></RoundedBox>
      {[[-0.55, 0.5], [0.55, 0.5], [-0.55, -0.5], [0.55, -0.5]].map(([x, y]) => <mesh key={`${x}${y}`} position={[x, y, 0.025]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 0.03, 16]} /><meshStandardMaterial color="#d9d4cf" metalness={0.9} roughness={0.25} /></mesh>)}
      <mesh geometry={tube} position={[0, 0.05, 0.06]}><meshBasicMaterial color={neon ? [5, 0.7, 2.4] : "#f3b8cc"} toneMapped={!neon} /></mesh>
      <pointLight position={[0, 0, 0.5]} color="#ff4f9a" intensity={neon ? 2.2 : 0} distance={3.5} />
    </group>
  );
}

/* tablero de corcho con polaroids en la pared lateral */
function Corkboard() {
  const cork = useCanvas(512, 384, (x) => { x.fillStyle = "#c9976a"; x.fillRect(0, 0, 512, 384); grain(x, 512, 384, 9000, 0.12); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(90,50,25,${0.06 + (i % 4) * 0.03})`; x.fillRect((i * 173) % 512, (i * 97) % 384, 2 + (i % 3), 2); } });
  const photos = useMemo(() => [["#ffd1e1", "#ff7fab"], ["#cfe6ff", "#7fb8ff"], ["#fff1c4", "#ffb057"], ["#e6dcff", "#9b7bff"], ["#d9f2e2", "#3fbf83"]].map(([a, b], i) => {
    const c = document.createElement("canvas"); c.width = 200; c.height = 240; const x = c.getContext("2d")!;
    x.fillStyle = "#fffdf8"; x.fillRect(0, 0, 200, 240);
    const g = x.createLinearGradient(0, 0, 0, 180); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(14, 14, 172, 172);
    x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.arc(60 + i * 18, 70 + (i % 2) * 30, 26 + i * 3, 0, 7); x.fill();
    x.fillStyle = "#8a6a70"; x.font = "italic 22px Georgia, serif"; x.textAlign = "center"; x.fillText(["♡", "2024", "sv ☀", "✿", "☕"][i], 100, 222);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }), []);
  const spots: [number, number, number][] = [[-0.7, 0.25, 0.12], [-0.15, 0.32, -0.08], [0.45, 0.22, 0.1], [-0.4, -0.35, -0.06], [0.25, -0.32, 0.14]];
  return (
    <group position={[-8.96, 1.4, -1.6]} rotation={[0, Math.PI / 2, 0]}>
      <RoundedBox args={[2.3, 1.65, 0.08]} radius={0.03}><meshStandardMaterial color="#fff4f2" roughness={0.5} /></RoundedBox>
      <mesh position={[0, 0, 0.042]}><planeGeometry args={[2.12, 1.47]} /><meshStandardMaterial map={cork} roughness={1} /></mesh>
      {spots.map(([x, y, r], i) => <group key={i} position={[x, y, 0.05 + i * 0.002]} rotation={[0, 0, r]}>
        <mesh><planeGeometry args={[0.42, 0.5]} /><meshStandardMaterial map={photos[i]} roughness={0.7} /></mesh>
        <mesh position={[0, 0.2, 0.02]}><sphereGeometry args={[0.03, 12, 12]} /><meshPhysicalMaterial color={["#ff5c9d", "#7fb8ff", "#ffc857", "#9b7bff", "#3fbf83"][i]} roughness={0.2} clearcoat={1} /></mesh>
      </group>)}
    </group>
  );
}

/* poster de papel pegado con cinta: dibujado en canvas */
type Draw = (x: CanvasRenderingContext2D, w: number, h: number, img?: HTMLImageElement) => void;
function Poster({ at, rot = [0, 0, 0], size, draw, img }: { at: [number, number, number]; rot?: [number, number, number]; size: [number, number]; draw: Draw; img?: string }) {
  const W = 600, H = Math.round((600 * size[1]) / size[0]);
  const tex = useCanvas(W, H, (x) => { draw(x, W, H); grain(x, W, H, 6000, 0.05); });
  // la imagen real llega después: se vuelve a pintar con ella
  useEffect(() => {
    if (!img) return;
    const im = new Image(); im.src = img;
    im.onload = () => { const x = (tex.image as HTMLCanvasElement).getContext("2d")!; draw(x, W, H, im); grain(x, W, H, 6000, 0.05); tex.needsUpdate = true; };
  }, [img, tex, draw, W, H]);
  return (
    <group position={at} rotation={rot}>
      <mesh><planeGeometry args={size} /><meshStandardMaterial map={tex} roughness={0.75} /></mesh>
      {[[-1, 1, 0.6], [1, 1, -0.6], [-1, -1, -0.6], [1, -1, 0.6]].map(([sx, sy, r], i) => <mesh key={i} position={[sx * (size[0] / 2 - 0.04), sy * (size[1] / 2 - 0.04), 0.004]} rotation={[0, 0, r]}><planeGeometry args={[0.2, 0.07]} /><meshStandardMaterial color="#fff6e8" transparent opacity={0.75} roughness={0.5} /></mesh>)}
    </group>
  );
}

/* One Direction: foto real (Fiona McKinlay, CC BY-SA 2.0, Wikimedia Commons) con título abajo */
function drawOneD(x: CanvasRenderingContext2D, w: number, h: number, img?: HTMLImageElement) {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1d2b5c"); g.addColorStop(1, "#e8546f"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const ph = h * 0.64;
  if (img) {
    // recorte tipo "cover" centrado en las caras
    const k = Math.max(w / img.width, ph / img.height), sw = w / k, sh = ph / k;
    x.drawImage(img, (img.width - sw) / 2, 0, sw, sh, 0, 0, w, ph);
    const fade = x.createLinearGradient(0, ph - 120, 0, ph); fade.addColorStop(0, "rgba(40,30,80,0)"); fade.addColorStop(1, "#3a2d6b"); x.fillStyle = fade; x.fillRect(0, ph - 120, w, 120);
  }
  const g2 = x.createLinearGradient(0, ph, 0, h); g2.addColorStop(0, "#3a2d6b"); g2.addColorStop(1, "#e8546f"); x.fillStyle = g2; x.fillRect(0, ph, w, h - ph);
  x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "900 88px Helvetica, Arial, sans-serif"; x.fillText("ONE", w / 2, ph + 95); x.fillText("DIRECTION", w / 2, ph + 180);
  x.font = "italic 28px Georgia, serif"; x.fillStyle = "#ffe2ec"; x.fillText("up all night ♡ take me home", w / 2, ph + 230);
  x.font = "14px Helvetica, Arial, sans-serif"; x.fillStyle = "#ffffff99"; x.fillText("Foto: Fiona McKinlay · CC BY-SA 2.0", w / 2, h - 18);
}

/* Avatar: pergamino con el logo real (dominio público, Wikimedia Commons) y los cuatro elementos */
function drawAvatar(x: CanvasRenderingContext2D, w: number, h: number, img?: HTMLImageElement) {
  const g = x.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, h * 0.7); g.addColorStop(0, "#f6e7c8"); g.addColorStop(1, "#d9bd8c"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = "#8a5a2b"; x.lineWidth = 6; x.strokeRect(24, 24, w - 48, h - 48); x.lineWidth = 2; x.strokeRect(36, 36, w - 72, h - 72);
  x.textAlign = "center"; x.fillStyle = "#5a3415";
  if (img) { const lw = w - 110, lh = (lw * img.height) / img.width; x.drawImage(img, 55, 60, lw, lh); }
  else { x.font = "700 92px Georgia, serif"; x.fillText("AVATAR", w / 2, 150); x.font = "italic 36px Georgia, serif"; x.fillText("The Last Airbender", w / 2, 200); }
  const cx = w / 2, cy = h * 0.62, R = 150, el = [["#c9a227", "agua", -1, -1], ["#3d7a3a", "tierra", 1, -1], ["#c2410c", "fuego", -1, 1], ["#5b8fb9", "aire", 1, 1]] as const;
  x.lineWidth = 5; x.strokeStyle = "#8a5a2b"; x.beginPath(); x.arc(cx, cy, R + 70, 0, 7); x.stroke();
  el.forEach(([, , sx, sy], i) => {
    const px = cx + sx * 90, py = cy + sy * 90, col = ["#2f6fa8", "#3d7a3a", "#c2410c", "#9fb7c9"][i];
    x.fillStyle = col; x.beginPath(); x.arc(px, py, 70, 0, 7); x.fill();
    x.strokeStyle = "#fff4dc"; x.fillStyle = "#fff4dc"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath();
    if (i === 0) { for (let k = 0; k < 3; k++) { x.moveTo(px - 40, py - 20 + k * 20); x.bezierCurveTo(px - 15, py - 40 + k * 20, px + 15, py + k * 20, px + 40, py - 20 + k * 20); } x.stroke(); }
    else if (i === 1) { x.rect(px - 30, py - 30, 60, 60); x.moveTo(px - 30, py); x.lineTo(px + 30, py); x.moveTo(px, py - 30); x.lineTo(px, py + 30); x.stroke(); }
    else if (i === 2) { x.moveTo(px, py - 45); x.bezierCurveTo(px + 40, py - 5, px + 25, py + 40, px, py + 40); x.bezierCurveTo(px - 25, py + 40, px - 40, py - 5, px, py - 45); x.fill(); }
    else { for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(px, py, 12 + k * 13, k, k + 4.2); x.stroke(); } }
  });
  x.font = "600 26px Georgia, serif"; x.fillStyle = "#5a3415"; x.fillText("agua · tierra · fuego · aire", w / 2, h - 70);
}

/* puf tejido con cojín encima */
function Pouf() {
  const knit = useCanvas(512, 256, (x) => { x.fillStyle = "#f6c6d4"; x.fillRect(0, 0, 512, 256); x.strokeStyle = "rgba(190,90,130,.35)"; x.lineWidth = 3; for (let i = 0; i < 512; i += 16) for (let j = 0; j < 256; j += 14) { x.beginPath(); x.moveTo(i, j); x.lineTo(i + 8, j + 10); x.lineTo(i + 16, j); x.stroke(); } }, [3, 2]);
  return (
    <group position={[-5.9, -3.52, 3.3]}>
      <mesh position={[0, 0.48, 0]} scale={[1, 0.62, 1]}><sphereGeometry args={[0.85, 48, 32]} /><meshStandardMaterial map={knit} roughness={1} /></mesh>
      <mesh position={[0.05, 1.02, 0]} rotation={[0.15, 0.4, 0.1]} scale={[1, 0.35, 0.9]}><sphereGeometry args={[0.45, 32, 24]} /><meshPhysicalMaterial color="#fff1e6" roughness={0.9} sheen={1} sheenColor="#ffffff" /></mesh>
    </group>
  );
}

export default function Decor({ plant = true }: { plant?: boolean }) {
  // la planta grande del rincón reutiliza la de la mesa, escalada y movida al piso
  const s = 2.2, at: [number, number, number] = [-7.9, -3.52, 1.4];
  return (
    <group>
      <Clock />
      <Neon />
      <Corkboard />
      <Poster at={[-7.45, 1.7, -4.43]} rot={[0, 0, 0.03]} size={[1.35, 1.9]} draw={drawOneD} img="/compu/posters/one-direction.jpg" />
      <Poster at={[-8.97, 2.1, 1.7]} rot={[0, Math.PI / 2, -0.025]} size={[1.4, 1.95]} draw={drawAvatar} img="/compu/posters/avatar-logo.png" />
      <Pouf />
      {plant && <group position={at} scale={s}><Plant at={[0, 0, 0]} /></group>}
    </group>
  );
}
