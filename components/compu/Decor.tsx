"use client";
import { RoundedBox } from "./RoundedBox";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { grain, useCanvas } from "./Room";
import Plant from "./Plant";

/* reloj de pared con la hora de verdad */
function Clock() {
  const h = useRef<THREE.Group>(null), m = useRef<THREE.Group>(null), s = useRef<THREE.Group>(null);
  const face = useCanvas(512, 512, (x) => {
    x.fillStyle = "#fffaf6"; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, big = i % 5 === 0;
      x.strokeStyle = big ? "#2b2927" : "#a89f92"; x.lineWidth = big ? 9 : 3; x.lineCap = "round";
      x.beginPath(); x.moveTo(256 + Math.sin(a) * (big ? 196 : 212), 256 - Math.cos(a) * (big ? 196 : 212)); x.lineTo(256 + Math.sin(a) * 226, 256 - Math.cos(a) * 226); x.stroke();
    }
    x.fillStyle = "#2b2927"; x.font = "italic 44px Georgia, serif"; x.textAlign = "center"; x.fillText("Meli", 256, 350);
  });
  useFrame(() => {
    const d = new Date(), sec = d.getSeconds() + d.getMilliseconds() / 1000, min = d.getMinutes() + sec / 60, hr = (d.getHours() % 12) + min / 60;
    s.current!.rotation.z = -(sec / 60) * Math.PI * 2; m.current!.rotation.z = -(min / 60) * Math.PI * 2; h.current!.rotation.z = -(hr / 12) * Math.PI * 2;
  });
  const hand = (len: number, w: number, c: string) => <mesh position={[0, len / 2 - 0.04, 0]}><boxGeometry args={[w, len, 0.01]} /><meshStandardMaterial color={c} roughness={0.4} metalness={0.4} /></mesh>;
  return (
    <group position={[0.55, 3.25, -4.42]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.48, 0.48, 0.1, 64]} /><meshPhysicalMaterial color="#b9975b" metalness={0.95} roughness={0.2} clearcoat={1} /></mesh>
      <mesh position={[0, 0, 0.051]}><circleGeometry args={[0.43, 64]} /><meshStandardMaterial map={face} roughness={0.6} /></mesh>
      <group position={[0, 0, 0.06]}>
        <group ref={h}>{hand(0.22, 0.03, "#5a3b30")}</group>
        <group ref={m} position={[0, 0, 0.012]}>{hand(0.33, 0.02, "#5a3b30")}</group>
        <group ref={s} position={[0, 0, 0.024]}>{hand(0.37, 0.008, "#8c4f55")}</group>
        <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.02, 16]} /><meshStandardMaterial color="#b9975b" metalness={0.9} roughness={0.2} /></mesh>
      </group>
      {/* vidrio */}
      <mesh position={[0, 0, 0.1]}><circleGeometry args={[0.44, 64]} /><meshPhysicalMaterial color="#fff" transparent opacity={0.08} roughness={0.03} clearcoat={1} depthWrite={false} /></mesh>
    </group>
  );
}

/* tablero de corcho con polaroids en la pared lateral */
function Corkboard() {
  const cork = useCanvas(512, 384, (x) => { x.fillStyle = "#c9976a"; x.fillRect(0, 0, 512, 384); grain(x, 512, 384, 9000, 0.12); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(90,50,25,${0.06 + (i % 4) * 0.03})`; x.fillRect((i * 173) % 512, (i * 97) % 384, 2 + (i % 3), 2); } });
  const photos = useMemo(() => [["#e3cfc9", "#a9656f"], ["#cdd6dc", "#5a6b7c"], ["#e8dcc0", "#b9975b"], ["#d8d3cc", "#6f655c"], ["#d5ddcf", "#5d6655"]].map(([a, b], i) => {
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
      <RoundedBox args={[2.3, 1.65, 0.08]} radius={0.03}><meshStandardMaterial color="#2d2a28" roughness={0.5} /></RoundedBox>
      <mesh position={[0, 0, 0.042]}><planeGeometry args={[2.12, 1.47]} /><meshStandardMaterial map={cork} roughness={1} /></mesh>
      {spots.map(([x, y, r], i) => <group key={i} position={[x, y, 0.05 + i * 0.002]} rotation={[0, 0, r]}>
        <mesh><planeGeometry args={[0.42, 0.5]} /><meshStandardMaterial map={photos[i]} roughness={0.7} /></mesh>
        <mesh position={[0, 0.2, 0.02]}><sphereGeometry args={[0.03, 12, 12]} /><meshPhysicalMaterial color={["#8c4f55", "#3f4d5c", "#b9975b", "#2f2d2b", "#5d6655"][i]} roughness={0.2} clearcoat={1} /></mesh>
      </group>)}
    </group>
  );
}

export default function Decor({ plant = true }: { plant?: boolean }) {
  // la planta grande del rincón reutiliza la de la mesa, escalada y movida al piso
  const s = 2.2, at: [number, number, number] = [-7.9, -3.52, 1.4];
  return (
    <group>
      <Clock />
      <Corkboard />
      {plant && <group position={at} scale={s}><Plant at={[0, 0, 0]} /></group>}
    </group>
  );
}
