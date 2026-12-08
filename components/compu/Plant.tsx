"use client";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { grain, useCanvas } from "./Room";

/* hoja de monstera: silueta con cortes, nervaduras y curvatura real */
function useLeafTexture() {
  return useCanvas(512, 512, (x) => {
    x.beginPath(); x.moveTo(256, 480);
    x.bezierCurveTo(90, 520, -5, 360, 26, 235); x.bezierCurveTo(48, 105, 170, 55, 256, 8);
    x.bezierCurveTo(342, 55, 464, 105, 486, 235); x.bezierCurveTo(517, 360, 422, 520, 256, 480); x.closePath();
    const g = x.createRadialGradient(256, 300, 20, 256, 270, 280); g.addColorStop(0, "#57a863"); g.addColorStop(1, "#1f6a42");
    x.fillStyle = g; x.fill(); x.save(); x.clip(); grain(x, 512, 512, 2600, 0.05);
    x.strokeStyle = "#a9d98f"; x.lineCap = "round"; x.lineWidth = 9; x.beginPath(); x.moveTo(256, 490); x.lineTo(256, 30); x.stroke();
    x.lineWidth = 3.5;
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = 430 - i * 76; x.beginPath(); x.moveTo(256, y); x.quadraticCurveTo(256 + s * 100, y - 15, 256 + s * 215, y - 105); x.stroke(); }
    x.restore();
    // cortes y agujeros
    x.globalCompositeOperation = "destination-out";
    for (const s of [-1, 1]) [[372, 105], [292, 125], [212, 118], [135, 90]].forEach(([y, len], i) => {
      const edge = 256 + s * (240 - (i === 3 ? 75 : 0));
      x.beginPath(); x.moveTo(edge + s * 60, y - 66); x.quadraticCurveTo(edge - s * len * 0.4, y - 32, edge - s * len, y + 4); x.quadraticCurveTo(edge - s * len * 0.2, y - 6, edge + s * 60, y - 22); x.fill();
      if (i < 3) { x.beginPath(); x.ellipse(256 + s * 48, y - 12, 9, 22, s * 0.9, 0, 7); x.fill(); }
    });
  });
}

function leafGeometry() {
  const g = new THREE.PlaneGeometry(1, 1, 28, 28);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i) + 0.5;
    p.setXYZ(i, u, v, -Math.abs(u) * 0.28 + u * u * 0.35 + v * v * 0.26 + Math.sin(v * 17) * Math.abs(u) * 0.035);
  }
  g.computeVertexNormals();
  return g;
}

/* [giro, alto del tallo, distancia, inclinación, tamaño] */
const leaves = [
  [0.1, 0.55, 0.34, 1.15, 0.62], [1.15, 0.8, 0.3, 0.85, 0.66], [-0.95, 0.74, 0.32, 0.95, 0.64], [2.3, 0.62, 0.3, 1.05, 0.52],
  [-2.2, 0.98, 0.2, 0.7, 0.58], [0.55, 1.18, 0.16, 0.55, 0.6], [-0.35, 1.36, 0.1, 0.4, 0.52], [3.1, 1.05, 0.22, 0.75, 0.48],
  [1.75, 1.3, 0.1, 0.45, 0.4], [-1.55, 0.45, 0.38, 1.4, 0.46], [0.85, 0.38, 0.4, 1.5, 0.42],
] as const;

export default function Plant({ at = [-2.3, 0, -1.85] }: { at?: [number, number, number] }) {
  const crown = useRef<THREE.Group>(null);
  const map = useLeafTexture(), geo = useMemo(leafGeometry, []);
  const stems = useMemo(() => leaves.map(([a, h, r]) => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(Math.sin(a) * 0.05, -0.05, Math.cos(a) * 0.05), new THREE.Vector3(Math.sin(a) * r * 0.2, h * 0.85, Math.cos(a) * r * 0.2), new THREE.Vector3(Math.sin(a) * r, h, Math.cos(a) * r)), 24, 0.017, 8)), []);
  const pot = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.3, 0], [0.325, 0.03], [0.43, 0.62], [0.455, 0.645], [0.455, 0.7], [0.425, 0.715], [0.395, 0.7], [0.385, 0.62]].map(([r, y]) => new THREE.Vector2(r, y)), 96), []);
  const pebbles = useMemo(() => Array.from({ length: 90 }, (_, i) => { const a = i * 2.4, r = 0.37 * Math.sqrt(i / 90); return [Math.cos(a) * r, Math.sin(a) * r, 0.022 + ((i * 7) % 5) * 0.005] as const; }), []);
  useFrame((s) => { crown.current!.rotation.z = Math.sin(s.clock.elapsedTime * 0.8) * 0.014; });
  return (
    <group position={at}>
      <mesh geometry={pot}><meshPhysicalMaterial color="#fbf3ec" roughness={0.28} clearcoat={0.8} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.625, 0]}><cylinderGeometry args={[0.388, 0.388, 0.02, 64]} /><meshStandardMaterial color="#3d261d" roughness={1} /></mesh>
      {pebbles.map(([x, z, r], i) => <mesh key={i} position={[x, 0.64, z]} scale={[1, 0.6, 1]}><dodecahedronGeometry args={[r]} /><meshStandardMaterial color={["#5a3a2a", "#43291d", "#6d4a35"][i % 3]} roughness={1} /></mesh>)}
      <group ref={crown} position={[0, 0.64, 0]}>
        {leaves.map(([a, h, r, tilt, size], i) => (
          <group key={i}>
            <mesh geometry={stems[i]}><meshStandardMaterial color="#4c8f4e" roughness={0.6} /></mesh>
            <group position={[Math.sin(a) * r, h, Math.cos(a) * r]} rotation={[0, a, 0]}>
              <mesh geometry={geo} rotation={[tilt, 0, ((i % 3) - 1) * 0.16]} scale={size}>
                <meshPhysicalMaterial map={map} color={["#ffffff", "#e4f2dc", "#cfe6cf"][i % 3]} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.42} clearcoat={0.35} clearcoatRoughness={0.3} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
