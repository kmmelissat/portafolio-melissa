"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { DepthOfField, EffectComposer, N8AO, Vignette, Bloom } from "@react-three/postprocessing";
import Room, { useCanvas, grain } from "./Room";
import { frame, PHONE } from "./frame";
import Plant from "./Plant";
import Frappe from "./Frappe";
import { IPhone, Lipstick, MacBook, Turntable } from "./Devices";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type P = { progress: React.RefObject<number>; onInside: (v: boolean) => void };
const { lerp, damp, smootherstep } = THREE.MathUtils;
const FADE = 1.8; // segundos en que la foto se funde con la escena, con la cámara quieta (igual que .cScene en el CSS)
const INTRO = 2.2; // acercamiento de entrada, después del fundido
/* equipos modestos: sin oclusión ambiental, que es lo más caro */
const modest = () => navigator.hardwareConcurrency <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;

const Gloss = ({ c, r = 0.25, m = 0 }: { c: string; r?: number; m?: number }) => <meshPhysicalMaterial color={c} roughness={r} metalness={m} clearcoat={0.8} clearcoatRoughness={0.15} />;

function Rig({ progress, onInside, start }: P & { start: React.RefObject<number | null> }) {
  const p = useRef<number | null>(null), skip = useRef(false), look = useMemo(() => new THREE.Vector3(), []), end = useMemo(() => new THREE.Vector3(), []);
  const { size } = useThree();
  useFrame((s, dt) => {
    // al recargar con la laptop ya abierta: arrancar directo ahí, sin repetir la intro ni el zoom
    if (p.current === null) { p.current = progress.current; skip.current = p.current > 0.01; }
    p.current = damp(p.current, progress.current, 7, dt);
    // el escritorio aparece cuando la cámara de verdad llegó, no cuando llegó el scroll
    onInside(p.current > 0.915);
    const k = smootherstep(p.current, 0.22, 0.92), aspect = size.width / size.height;
    const far = Math.max(1, 1.2 / aspect), since = start.current === null ? 0 : s.clock.elapsedTime - start.current - FADE;
    // arranca y frena suave; el puntero entra junto con el acercamiento para no desalinear la foto
    const moved = skip.current ? 1 : smootherstep(since / INTRO, 0, 1), intro = 1 - moved;
    // destino: de frente a la pantalla, llenando la vista
    const { d, phone } = frame(size.width, size.height);
    // en el celular la cámara baja a mirar el iPhone desde arriba; en pantallas grandes, de frente a la laptop
    if (phone) end.set(PHONE.x, PHONE.y + d, PHONE.z); else end.set(0, 1.261 + 0.174 * d, -1.246 + 0.985 * d);
    s.camera.position.set(
      lerp((2.6 + s.pointer.x * 1.1 * moved) * far + intro * 5, end.x, k),
      lerp((5 + s.pointer.y * 0.5 * moved) * far + intro * 2, end.y, k),
      lerp(9.6 * far + intro * 3, end.z, k));
    const aim = phone ? PHONE : { x: 0, y: 1.261, z: -1.246 };
    look.set(lerp(0, aim.x, k), lerp(aspect < 1 ? 1.1 : 0.95, aim.y, k), lerp(0, aim.z, k));
    // el "arriba" gira hacia el borde superior del iPhone para que la pantalla quede derecha
    if (phone) s.camera.up.set(lerp(0, PHONE.up[0], k), lerp(1, 0, k), lerp(0, PHONE.up[2], k)); else s.camera.up.set(0, 1, 0);
    s.camera.lookAt(look);
  });
  return null;
}

function Shadows({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useEffect(() => { g.current!.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const lit = !(m.material as THREE.Material & { isMeshBasicMaterial?: boolean }).isMeshBasicMaterial; m.castShadow = lit; m.receiveShadow = lit; }); }, []);
  return <group ref={g}>{children}</group>;
}

// avisa cuando ya se pintaron un par de cuadros con todo cargado, para hacer el fade de entrada
function Ready({ onReady, start }: { onReady: () => void; start: React.RefObject<number | null> }) {
  const n = useRef(0);
  useFrame((s) => { if (++n.current === 3) { start.current = s.clock.elapsedTime; onReady(); } });
  return null;
}

export default function Scene({ progress, onInside, onReady, onFail }: P & { onReady: () => void; onFail: () => void }) {
  // en teléfonos y tablets: sin postprocesado y con sombras chicas, para no agotar la GPU
  const [lite] = useState(() => matchMedia("(pointer: coarse)").matches);
  const wood = useCanvas(512, 512, (x) => { x.fillStyle = "#f7b3c8"; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 150; i++) { x.fillStyle = `rgba(${i % 2 ? "255,255,255" : "180,70,110"},.07)`; x.fillRect(0, Math.random() * 512, 512, 1 + Math.random() * 3); } grain(x, 512, 512, 5000, 0.07); });
  const start = useRef<number | null>(null), light = useMemo(modest, []);
  // en el celular la laptop se queda cerrada: todo pasa en el iPhone
  const [phone] = useState(() => innerWidth <= 700), shut = useRef(0);
  return (
    <Canvas flat shadows dpr={[1, 1.5]} camera={{ fov: 32, position: [7, 7, 13] }} eventSource={document.body} eventPrefix="client" onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onFail, { once: true })}>
      <color attach="background" args={["#f6cdd6"]} />
      <hemisphereLight args={["#fff2ea", "#b9788c", 0.55]} />
      <directionalLight position={[-6, 7, 3.5]} color="#ffe2c4" intensity={1.35} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.025} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-9, 9, 9, -9, 0.5, 30]} />
      </directionalLight>
      <Rig progress={progress} onInside={onInside} start={start} />
      <Suspense fallback={null}><Ready onReady={onReady} start={start} /><Shadows>
        <Room />
        <MacBook progress={phone ? shut : progress} />
        <Turntable />
        <IPhone />
        <Lipstick />
        <Plant />
        <Frappe />
        {/* mesita */}
        <mesh position={[0, -0.16, 0]} scale={[1.18, 1, 0.74]}><cylinderGeometry args={[3.9, 3.82, 0.3, 96]} /><meshPhysicalMaterial map={wood} roughness={0.42} clearcoat={0.5} clearcoatRoughness={0.3} /></mesh>
        {[[-2.9, 1.5], [2.9, 1.5], [-2.9, -1.5], [2.9, -1.5]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, -1.9, z]}><cylinderGeometry args={[0.15, 0.09, 3.2, 32]} /><Gloss c="#e8b98c" r={0.5} /></mesh>)}
      </Shadows></Suspense>
      <Environment resolution={lite ? 128 : 256}>
        <color attach="background" args={["#7d6068"]} />
        <Lightformer intensity={4} color="#fff0e0" position={[-6, 3, 1]} scale={[4, 5, 1]} />
        <Lightformer intensity={1.8} position={[0, 6, 2]} scale={[9, 2, 1]} />
        <Lightformer intensity={1.2} color="#ffd0e4" position={[6, 1, 3]} scale={[1, 6, 1]} />
      </Environment>
      {!lite && <EffectComposer multisampling={2}>
        {light ? <></> : <N8AO aoRadius={0.6} intensity={2.2} distanceFalloff={0.8} color="#4a1830" />}
        <DepthOfField target={[0, 1, -0.7]} worldFocusRange={4.5} bokehScale={2.6} />
        <Bloom mipmapBlur intensity={0.5} luminanceThreshold={1.1} />
        <Vignette offset={0.25} darkness={0.5} />
      </EffectComposer>}
    </Canvas>
  );
}
