"use client";
import { useMemo } from "react";
import * as THREE from "three";
import { grain, useCanvas } from "./Room";

const lathe = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 72);

/* espiral que sube y se cierra: sirve para la crema batida y el caramelo */
function swirl(from: number, to: number, y: number, h: number, thick: number, turns: number) {
  const pts = Array.from({ length: 160 }, (_, i) => { const t = i / 159, a = t * Math.PI * 2 * turns, r = from + (to - from) * t; return new THREE.Vector3(Math.cos(a) * r, y + h * t, Math.sin(a) * r); });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, thick, 16);
}

export default function Frappe() {
  /* café mezclado con hielo, leche abajo y caramelo escurriendo */
  const drink = useCanvas(1024, 512, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#d9a877"); g.addColorStop(0.5, "#b97f55"); g.addColorStop(1, "#e8c9a6");
    x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    x.filter = "blur(9px)";
    for (let i = 0; i < 150; i++) { x.fillStyle = i % 2 ? "rgba(255,238,215,.4)" : "rgba(110,62,35,.3)"; x.beginPath(); x.ellipse(Math.random() * 1024, Math.random() * 512, 8 + Math.random() * 34, 5 + Math.random() * 16, Math.random() * 3, 0, 7); x.fill(); }
    x.filter = "blur(2px)"; x.strokeStyle = "#a65f1f"; x.lineCap = "round";
    for (let i = 0; i < 15; i++) { const a = i * 71 + Math.random() * 30; x.lineWidth = 7 + Math.random() * 13; x.beginPath(); x.moveTo(a, 0); x.bezierCurveTo(a + 30, 60, a - 25, 100, a + 8, 70 + Math.random() * 200); x.stroke(); }
    x.filter = "none"; grain(x, 1024, 512, 5000, 0.14);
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
    cream: swirl(0.2, 0.015, 0.85, 0.25, 0.075, 3.3),
    caramel: swirl(0.255, 0.03, 0.905, 0.265, 0.012, 4.6),
    straw: new THREE.CylinderGeometry(0.032, 0.032, 1.35, 24),
  }), []);
  const plastic = <meshPhysicalMaterial color="#ffffff" transparent opacity={0.2} roughness={0.04} clearcoat={1} envMapIntensity={2.2} depthWrite={false} side={THREE.DoubleSide} />;
  return (
    <group position={[-2.2, 0.005, 1.4]} scale={0.95}>
      <mesh geometry={g.liquid} position={[0, 0.425, 0]}><meshStandardMaterial map={drink} roughness={0.38} /></mesh>
      <mesh geometry={g.cup}>{plastic}</mesh>
      <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.322, 0.018, 16, 80]} /><meshPhysicalMaterial color="#ffffff" transparent opacity={0.65} roughness={0.08} clearcoat={1} /></mesh>
      <mesh position={[0, 0.84, 0]}><cylinderGeometry args={[0.29, 0.29, 0.04, 64]} /><meshStandardMaterial color="#fff4e6" roughness={0.75} /></mesh>
      <mesh geometry={g.cream}><meshStandardMaterial color="#fffaf1" roughness={0.6} /></mesh>
      <mesh geometry={g.caramel} position={[0, 0.048, 0]}><meshPhysicalMaterial color="#b8691c" roughness={0.18} clearcoat={1} /></mesh>
      <mesh geometry={g.dome}>{plastic}</mesh>
      <mesh geometry={g.straw} position={[0.07, 0.94, -0.02]} rotation={[0.05, 0, -0.18]}><meshPhysicalMaterial color="#ff5c9d" roughness={0.25} clearcoat={1} /></mesh>
      {/* etiqueta curva sobre el vaso, mirando a la cámara */}
      <mesh position={[0, 0.43, 0]}><cylinderGeometry args={[0.2985, 0.2625, 0.3, 40, 1, true, -0.24, 1.05]} /><meshStandardMaterial map={label} transparent alphaTest={0.5} roughness={0.5} /></mesh>
    </group>
  );
}
