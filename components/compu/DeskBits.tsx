"use client";
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

/* detalles del escritorio: solo meshStandardMaterial (el mismo shader que Gloss), sin luces ni materiales nuevos */
const Std = ({ c, r = 0.35, m = 0 }: { c: string; r?: number; m?: number }) => <meshStandardMaterial color={c} roughness={r} metalness={m} />;

/* taza con plumones, al frente a la izquierda (entre el tocadiscos y la laptop) */
function Mug() {
  // perfil cerrado (afuera, borde, adentro) para que la taza tenga grosor y no necesite DoubleSide
  const body = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.19, 0], [0.205, 0.02], [0.21, 0.44], [0.19, 0.45], [0.18, 0.44], [0.18, 0.05], [0, 0.05]].map(([r, y]) => new THREE.Vector2(r, y)), 64), []);
  const pens: [string, number, number, number][] = [["#f27aae", 0.06, 0.04, 0.18], ["#7fb8ff", -0.07, 0.03, -0.15], ["#ffc857", 0.0, -0.08, 0.05], ["#9b7bff", -0.03, 0.07, -0.05]];
  return (
    <group position={[-2.1, 0, 2.0]} rotation={[0, 0.5, 0]}>
      <mesh geometry={body}><Std c="#fff4ee" r={0.18} /></mesh>
      <mesh position={[0.22, 0.23, 0]}><torusGeometry args={[0.1, 0.025, 12, 32, Math.PI]} /><Std c="#fff4ee" r={0.18} /></mesh>
      {/* corazón pintado al frente */}
      <mesh position={[0, 0.24, 0.207]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.07, 0.07, 0.006]} /><Std c="#fb9d9c" /></mesh>
      {pens.map(([c, x, z, t]) => (
        <group key={c} position={[x, 0.05, z]} rotation={[z * 2, 0, t]}>
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.022, 0.022, 0.6, 12]} /><Std c={c} /></mesh>
          <mesh position={[0, 0.63, 0]}><cylinderGeometry args={[0.024, 0.024, 0.08, 12]} /><Std c="#fffaf6" /></mesh>
        </group>
      ))}
    </group>
  );
}

/* pila de libros junto a la lámpara, con una libreta arriba */
function Books() {
  const stack: [string, number, number, number][] = [["#c9b6ff", 1.05, 0.13, 0.05], ["#bfe0ff", 0.98, 0.11, -0.06], ["#ff9d7a", 0.9, 0.09, 0.1]];
  let y = 0;
  return (
    <group position={[4.05, 0, -0.55]} rotation={[0, 0.25, 0]}>
      {stack.map(([c, w, h, r]) => {
        y += h;
        return (
          <group key={c} position={[0, y - h / 2, 0]} rotation={[0, r, 0]}>
            <RoundedBox args={[w, h, w * 0.7]} radius={0.015}><Std c={c} r={0.55} /></RoundedBox>
            {/* hojas: un poco metidas respecto a la portada */}
            <mesh position={[0.012, 0, 0]}><boxGeometry args={[w - 0.02, h * 0.8, w * 0.7 + 0.004]} /><Std c="#fffaf3" r={0.9} /></mesh>
          </group>
        );
      })}
      <group position={[0.05, y + 0.012, 0.02]} rotation={[0, -0.18, 0]}>
        <RoundedBox args={[0.6, 0.024, 0.42]} radius={0.01}><Std c="#fcefb6" r={0.6} /></RoundedBox>
        <mesh position={[0.18, 0.016, 0]}><boxGeometry args={[0.03, 0.006, 0.43]} /><Std c="#f27aae" r={0.5} /></mesh>
      </group>
    </group>
  );
}

/* cable del cargador: sale del puerto izquierdo de la laptop, rodea la planta y cae por el borde trasero */
function Cable() {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    [-1.66, 0.066, -0.75], [-1.82, 0.022, -0.82], [-1.72, 0.018, -1.35], [-1.45, 0.018, -2.0], [-1.35, 0.016, -2.33],
    [-1.33, -0.06, -2.47], [-1.32, -0.45, -2.52], [-1.28, -1.6, -2.5],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 96, 0.018, 8), []);
  return (
    <group>
      <mesh geometry={geo}><Std c="#fbfbfb" r={0.45} /></mesh>
      {/* conector magnético pegado al puerto */}
      <mesh position={[-1.63, 0.066, -0.75]}><boxGeometry args={[0.07, 0.03, 0.13]} /><Std c="#d9d9de" r={0.25} m={0.8} /></mesh>
    </group>
  );
}

export default function DeskBits() {
  return <group><Mug /><Books /><Cable /></group>;
}
