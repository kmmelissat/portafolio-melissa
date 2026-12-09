"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, useProgress } from "@react-three/drei";
import { RoundedBox } from "./RoundedBox";
import Room, { useCanvas, grain } from "./Room";
import { frame, celFrame, PHONE } from "./frame";
import Plant from "./Plant";
import Decor from "./Decor";
import DeskBits from "./DeskBits";
import { IPhone, Lipstick, MacBook, Turntable } from "./Devices";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { usePlayer } from "./music";
import { DEBUG, log, mark, warn } from "./debug";

type P = { progress: React.RefObject<number>; onInside: (v: boolean) => void; cel: React.RefObject<boolean> };
const Effects = lazy(() => import("./Effects"));
const { lerp, damp, smootherstep } = THREE.MathUtils;
const FADE = 1.0; // segundos en que la foto se funde con la escena, con la cámara quieta (igual que .cScene en el CSS)
const INTRO = 1.4; // acercamiento de entrada, después del fundido
/* equipos modestos: sin oclusión ambiental, que es lo más caro */
const modest = () => navigator.hardwareConcurrency <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;

const Gloss = ({ c, r = 0.25, m = 0 }: { c: string; r?: number; m?: number }) => <meshStandardMaterial color={c} roughness={r} metalness={m} />;

function Rig({ progress, onInside, start, cel }: P & { start: React.RefObject<number | null> }) {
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
    // en pantallas grandes, si tocaron el iPhone, el destino es el iPhone (como en el celular)
    const f = frame(size.width, size.height), toCel = !f.phone && cel.current, phone = f.phone || toCel, d = toCel ? celFrame(size.width, size.height).d : f.d;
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

function Shadows({ children, stage }: { children: React.ReactNode; stage: number }) {
  const g = useRef<THREE.Group>(null);
  useEffect(() => { g.current!.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const lit = !(m.material as THREE.Material & { isMeshBasicMaterial?: boolean }).isMeshBasicMaterial; m.castShadow = lit; m.receiveShadow = lit; }); }, [stage]); // cada tanda nueva de objetos
  return <group ref={g}>{children}</group>;
}


/* monta la escena por tandas, una por tarea: React renderiza de golpe todo lo que se monta junto (~300 ms en un teléfono lento)
   y congela la barra de carga, el scroll y los toques. Entre tanda y tanda el hilo principal respira */
const STAGES = 3;
function Stages({ children }: { children: (stage: number) => React.ReactNode }) {
  const [n, set] = useState(1);
  useEffect(() => { mark(`tanda ${n} montada`); if (n >= STAGES) return; const t = setTimeout(() => set(n + 1), 0); return () => clearTimeout(t); }, [n]);
  return <>{children(n)}</>;
}

/* lámpara de mesa: base de cerámica tipo jarrón, cuello dorado y pantalla plisada que se ilumina por dentro. Clic = luces */
const lathe = (p: number[][], n = 64) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n);
function Lamp({ lights, onLights }: { lights: boolean; onLights: () => void }) {
  const [hover, setHover] = useState(false), chain = useRef<THREE.Group>(null), pull = useRef(0);
  useFrame((_, dt) => { pull.current = THREE.MathUtils.damp(pull.current, 0, 6, dt); chain.current!.position.y = -pull.current * 0.08; });
  const g = useMemo(() => {
    // jarrón: panza redonda que se cierra en un cuello corto
    const base = lathe([[0, 0], [0.2, 0], [0.24, 0.02], [0.3, 0.12], [0.36, 0.3], [0.37, 0.42], [0.34, 0.58], [0.26, 0.72], [0.14, 0.8], [0.11, 0.84], [0.12, 0.88], [0, 0.88]], 96);
    // pantalla plisada: tronco de cono con pliegues
    const shade = new THREE.CylinderGeometry(0.34, 0.56, 0.62, 192, 12, true), p = shade.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.035 * Math.abs(Math.sin(a * 18)); p.setX(i, x * k); p.setZ(i, z * k); }
    shade.computeVertexNormals();
    return { base, shade };
  }, []);
  const glaze = useCanvas(512, 256, (x) => {
    const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#f7a3c0"); gr.addColorStop(1, "#e97fa6"); x.fillStyle = gr; x.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(255,255,255,${0.04 + (i % 5) * 0.012})`; x.beginPath(); x.arc((i * 97) % 512, (i * 53) % 256, 1 + (i % 3), 0, 7); x.fill(); }
  });
  const gold = <Gloss c="#e8c58a" r={0.2} m={0.95} />;
  const glow = lights ? 1.1 : 0;
  return (
    <group position={[4.1, 0, -1.6]}
      onClick={(e) => { e.stopPropagation(); pull.current = 1; onLights(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }}>
      {/* cadenita para prender y apagar: baja al jalarla */}
      <group ref={chain} position={[0.25, 1.2, 0.2]}>
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, -i * 0.035, 0]}><sphereGeometry args={[0.011, 8, 8]} />{gold}</mesh>)}
        <mesh position={[0, -0.36, 0]}><cylinderGeometry args={[0.02, 0.03, 0.08, 16]} /><Gloss c={hover ? "#ff8fbd" : "#f27aae"} r={0.2} /></mesh>
      </group>
      <mesh geometry={g.base}><meshStandardMaterial map={glaze} roughness={0.12} /></mesh>
      <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.09, 0.11, 0.05, 32]} />{gold}</mesh>
      <mesh position={[0, 1.08, 0]}><cylinderGeometry args={[0.022, 0.022, 0.36, 12]} />{gold}</mesh>
      <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.05, 0.06, 0.1, 20]} /><meshStandardMaterial color="#f4ece4" roughness={0.6} /></mesh>
      <mesh position={[0, 1.36, 0]}><sphereGeometry args={[0.1, 24, 24]} /><meshBasicMaterial color={lights ? [5, 3.8, 2.4] : "#f1ebe4"} toneMapped={!lights} /></mesh>
      {/* pantalla: tela que deja pasar la luz */}
      <group position={[0, 1.5, 0]}>
        <mesh geometry={g.shade}><meshStandardMaterial color={hover ? "#fff5ef" : "#fdeee6"} emissive="#ffc58f" emissiveIntensity={glow} roughness={0.95} side={THREE.DoubleSide} /></mesh>
        {[0.31, -0.31].map((y, i) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[i ? 0.575 : 0.35, 0.01, 8, 96]} /><meshStandardMaterial color="#e6c9b5" roughness={0.7} /></mesh>)}
      </group>
      {/* siempre montadas (apagadas = intensidad 0): quitar o poner luces recompila todos los shaders */}
      {/* siempre montadas (apagadas = intensidad 0): quitar o poner luces recompila todos los shaders */}
      <pointLight position={[0, 1.4, 0]} color="#ffc98f" intensity={lights ? 1.6 : 0} distance={4} />
      <pointLight position={[0, 1.05, 0]} color="#ffb877" intensity={lights ? 2.4 : 0} distance={3} />
    </group>
  );
}

/* escritorio de trabajo: cubierta de roble, alfombrilla bajo la laptop, cajonera a la derecha, patas a la izquierda y lámpara */
function Desk() {
  const { lamp, toggleLamp } = usePlayer();
  const oak = useCanvas(1024, 512, (x) => {
    x.fillStyle = "#e2bf96"; x.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 140; i++) {
      const y = (i * 211) % 512, a = 0.04 + ((i * 7) % 5) * 0.015;
      x.strokeStyle = i % 3 ? `rgba(150,95,55,${a})` : `rgba(255,240,220,${a})`; x.lineWidth = 1 + (i % 4);
      x.beginPath(); x.moveTo(0, y); for (let px = 0; px <= 1024; px += 64) x.lineTo(px, y + Math.sin(px / 140 + i) * 6); x.stroke();
    }
    grain(x, 1024, 512, 9000, 0.05);
  });
  const lacquer = <Gloss c="#fbe7ec" r={0.3} />, gold = <Gloss c="#e8c58a" r={0.2} m={0.95} />;
  const hover = { onPointerOver: () => { document.body.style.cursor = "pointer"; }, onPointerOut: () => { document.body.style.cursor = ""; } };
  return (
    <group>
      {/* cubierta */}
      <RoundedBox args={[9.8, 0.2, 5]} radius={0.06} smoothness={4} position={[0, -0.11, 0.1]}><meshStandardMaterial map={oak} roughness={0.42} /></RoundedBox>
      {/* alfombrilla de fieltro bajo la laptop */}
      <RoundedBox args={[4.3, 0.016, 2.75]} radius={0.007} position={[0, -0.003, 0.15]}><meshStandardMaterial color="#f1c3cf" roughness={1} /></RoundedBox>
      {/* cajonera con 3 cajones y jaladeras doradas */}
      <group position={[3.75, -1.87, 0.15]}>
        <RoundedBox args={[2.1, 3.3, 4.5]} radius={0.05}>{lacquer}</RoundedBox>
        {[1.05, 0, -1.05].map((y) => <group key={y} position={[0, y, 2.26]}>
          <RoundedBox args={[1.9, 0.96, 0.05]} radius={0.02}><Gloss c="#f6d3dc" r={0.28} /></RoundedBox>
          <RoundedBox args={[0.7, 0.05, 0.06]} radius={0.02} position={[0, 0.25, 0.06]}>{gold}</RoundedBox>
        </group>)}
        <mesh position={[0, -1.68, 0]}><boxGeometry args={[1.9, 0.08, 4.3]} />{gold}</mesh>
      </group>
      {/* patas del lado izquierdo, con travesaño y pies dorados */}
      {[-1.85, 2.05].map((z) => <group key={z} position={[-4.55, -0.21, z]}>
        <mesh position={[0, -1.62, 0]}><boxGeometry args={[0.16, 3.24, 0.16]} />{lacquer}</mesh>
        <mesh position={[0, -3.22, 0]}><boxGeometry args={[0.2, 0.08, 0.2]} />{gold}</mesh>
      </group>)}
      <mesh position={[-4.55, -2.6, 0.1]}><boxGeometry args={[0.1, 0.1, 3.9]} />{lacquer}</mesh>
      {/* faldón trasero */}
      <mesh position={[-0.9, -0.75, -2.25]}><boxGeometry args={[7.2, 1.05, 0.06]} />{lacquer}</mesh>
      <Lamp lights={lamp} onLights={toggleLamp} />
    </group>
  );
}

/* compila todos los shaders en paralelo (KHR_parallel_shader_compile) antes del primer cuadro:
   así la GPU no congela la página compilando en medio de la carga. Con tope por si el navegador no lo soporta bien */
function Warmup({ onDone }: { onDone: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let done = false;
    const t = performance.now();
    mark("compilando shaders");
    const finish = (why: string) => () => { if (!done) { done = true; mark(`shaders listos (${why}) en ${(performance.now() - t).toFixed(0)}ms`, gl.info.programs?.length + " programas"); onDone(); } };
    gl.compileAsync(scene, camera).then(finish("ok"), finish("error"));
    const cap = setTimeout(() => { warn("compileAsync no terminó en 6s: se arranca de todos modos (aquí suele trabarse)"); finish("tope 6s")(); }, 6000);
    return () => clearTimeout(cap);
  }, [gl, scene, camera, onDone]);
  return null;
}

/* sombras bajo demanda: la luz no se mueve, así que el mapa de sombras solo se recalcula
   al cambiar las luces o mientras la tapa de la laptop se abre (no 60 veces por segundo) */
function StaticShadows({ progress, deps }: { progress: React.RefObject<number>; deps: unknown[] }) {
  const gl = useThree((s) => s.gl), last = useRef(-1);
  useEffect(() => { gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; return () => { gl.shadowMap.autoUpdate = true; }; }, [gl]);
  useEffect(() => { gl.shadowMap.needsUpdate = true; }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  // sigue un ratito después del último cambio: la tapa termina de moverse con amortiguación
  const until = useRef(0);
  useFrame((s) => {
    const now = s.clock.elapsedTime;
    if (Math.abs(progress.current - last.current) > 0.0005) { last.current = progress.current; until.current = now + 0.8; }
    if (now < until.current) gl.shadowMap.needsUpdate = true;
  });
  return null;
}

// avisa cuánto falta: porcentaje de imágenes y texturas descargadas
function Progress({ on }: { on?: (n: number) => void }) {
  // se suscribe afuera del render: useLoader empieza descargas mientras React dibuja, y el aviso se difiere para no actualizar en medio
  useEffect(() => {
    if (!on) return;
    let t = 0;
    let seen = 0;
    const send = () => {
      const st = useProgress.getState();
      if (DEBUG && st.loaded !== seen) { seen = st.loaded; log(`archivo ${st.loaded}/${st.total}: ${st.item}`); }
      if (DEBUG && st.errors.length) warn("archivos que fallaron:", st.errors);
      clearTimeout(t); t = window.setTimeout(() => on(st.progress));
    };
    send();
    const off = useProgress.subscribe(send);
    return () => { off(); clearTimeout(t); };
  }, [on]);
  return null;
}

/* debug: cuadros por segundo cada 2s, y aviso de cuadros que tardan mucho */
function Fps({ q }: { q: number }) {
  const n = useRef(0), t0 = useRef(0), prev = useRef(0);
  useFrame((s) => {
    const now = performance.now();
    if (prev.current && now - prev.current > 200) warn(`cuadro lento: ${(now - prev.current).toFixed(0)}ms`);
    prev.current = now; n.current++;
    if (!t0.current) t0.current = now;
    if (now - t0.current > 2000) { log(`fps ${(n.current * 1000 / (now - t0.current)).toFixed(0)} · calidad ${q} · dpr ${s.gl.getPixelRatio()} · ${s.gl.info.render.calls} llamadas`); n.current = 0; t0.current = now; }
  });
  return null;
}

// avisa cuando ya se pintaron un par de cuadros con todo cargado, para hacer el fade de entrada
function Ready({ onReady, start }: { onReady: () => void; start: React.RefObject<number | null> }) {
  const n = useRef(0);
  useFrame((s) => { if (++n.current === 3) { mark("escena lista (primeros cuadros pintados)", { llamadas: s.gl.info.render.calls, triangulos: s.gl.info.render.triangles, texturas: s.gl.info.memory.textures }); start.current = s.clock.elapsedTime; s.setEvents({ enabled: true }); onReady(); } });
  return null;
}

export default function Scene({ progress, onInside, onReady, onFail, onPhone, phoneLabel, cel, parked, onLoad, onWarm }: P & { onLoad?: (n: number) => void; onWarm?: () => void; onReady: () => void; onFail: () => void; onPhone?: () => void; phoneLabel?: string; parked?: boolean }) {
  // en teléfonos y tablets: sin postprocesado y con sombras chicas, para no agotar la GPU
  const [lite] = useState(() => matchMedia("(pointer: coarse)").matches);
  const start = useRef<number | null>(null), light = useMemo(modest, []);
  /* calidad que se adapta: 2 = todos los efectos, 1 = sin oclusión ni desenfoque, 0 = sin efectos y resolución 1x.
     Si los cuadros por segundo caen, baja un nivel */
  const [q, setQ] = useState(() => (light ? 1 : 2)), lower = useMemo(() => () => setQ((v) => { warn(`fps bajos: calidad ${v} → ${Math.max(0, v - 1)}`); return Math.max(0, v - 1); }), []);
  useEffect(() => { mark("Scene montada", { lite, modesto: light, calidad: q }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // no se dibuja nada hasta que los shaders estén compilados (mientras, se ve la foto del cuarto)
  const [loop, setLoop] = useState<"never" | "always">("never"), warm = useMemo(() => () => { setLoop("always"); onWarm?.(); }, [onWarm]);
  // en el celular la laptop se queda cerrada: todo pasa en el iPhone
  const [phone] = useState(() => innerWidth <= 700), shut = useRef(0);
  // la tapa no se abre cuando la cámara va al iPhone
  const lid = useMemo(() => ({ get current() { return cel.current ? 0 : progress.current; } }), [cel, progress]) as React.RefObject<number>;
  // interacciones: guirnalda, música y álbum del tocadiscos
  const { lights, playing, album, toggle, next, prev, toggleLights } = usePlayer();
  // dentro de la laptop o del cel solo se redibuja si cambia el tamaño de la ventana.
  // resolución tope 1.25x: en retina, 1.5x casi duplicaba el trabajo de la GPU
  return (
    <Canvas frameloop={loop === "never" ? "never" : parked ? "demand" : "always"} flat shadows="percentage" dpr={q === 2 ? [1, 1.25] : 1} camera={{ fov: 32, position: [7, 7, 13] }} eventSource={document.body} eventPrefix="client" onCreated={({ gl, setEvents }) => {
      setEvents({ enabled: false });
      // revisar errores de shader obliga a esperar a la GPU en cada uno: solo en desarrollo o con ?debug
      gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production" || DEBUG;
      gl.domElement.addEventListener("webglcontextlost", (e) => { warn("💥 se perdió el contexto WebGL (la GPU se reinició o se quedó sin memoria)", e); onFail(); }, { once: true });
      if (DEBUG) { const c = gl.getContext(), ext = c.getExtension("WEBGL_debug_renderer_info"); mark("WebGL creado", { gpu: ext ? c.getParameter(ext.UNMASKED_RENDERER_WEBGL) : c.getParameter(c.RENDERER), paraleloShaders: !!c.getExtension("KHR_parallel_shader_compile") }); }
    }}>
      <color attach="background" args={["#f6cdd6"]} />
      <hemisphereLight args={["#fff2ea", "#b9788c", lights ? 0.55 : 0.25]} />
      <directionalLight position={[-6, 7, 3.5]} color={lights ? "#ffe2c4" : "#b9b6e0"} intensity={lights ? 1.35 : 0.55} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.025} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-9, 9, 9, -9, 0.5, 30]} />
      </directionalLight>
      <Progress on={onLoad} />
      {DEBUG && <Fps q={q} />}
      <PerformanceMonitor bounds={() => [20, 60]} onDecline={lower} flipflops={3} onFallback={() => { warn("fps siguen bajos: sin efectos"); setQ(0); }} />
      <Rig progress={progress} onInside={onInside} start={start} cel={cel} />
      <Suspense fallback={null}><Ready onReady={onReady} start={start} /><Stages>{(stage) => <><Shadows stage={stage}>
        <Room lights={lights} onLights={toggleLights} />
        {stage >= 2 && <>
          <MacBook progress={phone ? shut : lid} closed={phone} />
          <Turntable playing={playing} album={album} onToggle={toggle} onNext={next} onPrev={prev} />
          <IPhone onOpen={phone ? undefined : onPhone} label={phoneLabel} />
          <Lipstick />
        </>}
        {stage >= 3 && <>
          {/* en el celular sin plantas: son lo que más geometría cuesta (53 mil triángulos la del escritorio) y no se ven al mirar el iPhone */}
          {!phone && <Plant />}
          <Desk />
          <DeskBits />
          <Decor plant={!phone} />
        </>}
      </Shadows><StaticShadows progress={progress} deps={[lights, phone]} />{stage >= STAGES && <Warmup onDone={warm} />}</>}</Stages></Suspense>
      <Environment resolution={lite ? 128 : 256}>
        <color attach="background" args={["#7d6068"]} />
        <Lightformer intensity={4} color="#fff0e0" position={[-6, 3, 1]} scale={[4, 5, 1]} />
        <Lightformer intensity={1.8} position={[0, 6, 2]} scale={[9, 2, 1]} />
        <Lightformer intensity={1.2} color="#ffd0e4" position={[6, 1, 3]} scale={[1, 6, 1]} />
      </Environment>
      {!lite && q > 0 && <Suspense fallback={null}><Effects q={q} /></Suspense>}
    </Canvas>
  );
}
