"use client";
import { RoundedBox, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { wallpaper } from "./wallpaper";
import * as THREE from "three";
import { useCanvas } from "./Room";

const Metal = ({ c, r = 0.3, m = 0.7 }: { c: string; r?: number; m?: number }) => <meshPhysicalMaterial color={c} roughness={r} metalness={m} clearcoat={0.3} />;

function rounded(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* placa horizontal con esquinas redondeadas y canto suave, como el aluminio de Apple */
function Slab({ w, d, t, r, children, position }: { w: number; d: number; t: number; r: number; children: React.ReactNode; position?: [number, number, number] }) {
  const geo = useMemo(() => {
    const b = Math.min(t * 0.3, 0.018);
    const g = new THREE.ExtrudeGeometry(rounded(w - b * 2, d - b * 2, r), { depth: t - b * 2, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 16 });
    g.center(); g.rotateX(-Math.PI / 2);
    return g;
  }, [w, d, t, r]);
  return <mesh geometry={geo} position={position}>{children}</mesh>;
}

const font = "-apple-system, 'SF Pro Display', sans-serif";

export function MacBook({ progress }: { progress: React.RefObject<number> }) {
  const lid = useRef<THREE.Group>(null), placed = useRef(false);
  const screen = useCanvas(1600, 1036, (x) => { x.fillStyle = "#7d6aa8"; x.fillRect(0, 0, 1600, 1036); });
  useEffect(() => {
    const img = new Image(); img.src = wallpaper;
    Promise.all([img.decode(), document.fonts.ready]).then(() => {
      const x = (screen.image as HTMLCanvasElement).getContext("2d")!;
      // mismo recorte que background-size: cover
      const k = Math.max(1600 / img.width, 1036 / img.height);
      x.drawImage(img, (1600 - img.width * k) / 2, (1036 - img.height * k) / 2, img.width * k, img.height * k);
      // los widgets, en pequeño, igual que en el escritorio
      [[60, 90, 250, "#a6628f"], [332, 90, 250, "#4686c6"], [604, 90, 250, "#ffffff"]].forEach(([a, b, w, c]) => { x.fillStyle = c as string; x.beginPath(); x.roundRect(a as number, b as number, w as number, 250, 42); x.fill(); });
      x.fillStyle = "#fff"; x.textAlign = "left"; x.font = `600 42px ${font}`; x.fillText("Lover", 84, 275); x.font = `400 30px ${font}`; x.fillText("Taylor Swift", 84, 315);
      x.font = `600 30px ${font}`; x.fillText("San Salvador", 356, 145); x.font = `300 100px ${font}`; x.fillText("⛅", 356, 285);
      x.fillStyle = "#e0447f"; x.font = `700 28px ${font}`; x.fillText(new Date().toLocaleDateString("es", { month: "long" }).toUpperCase(), 630, 140);
      x.fillStyle = "#444"; for (let i = 0; i < 28; i++) { x.beginPath(); x.arc(638 + (i % 7) * 31, 180 + Math.floor(i / 7) * 40, 6, 0, 7); x.fill(); }
      const art = new Image(); art.src = "/compu/lover.jpg";
      art.decode().then(() => { x.drawImage(art, 84, 112, 118, 118); screen.needsUpdate = true; });
      screen.needsUpdate = true;
    });
  }, [screen]);
  const logo = useCanvas(256, 256, (x) => {
    x.fillStyle = "#fff"; x.font = `200px ${font}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("", 128, 128);
  });
  const keyboard = useCanvas(1300, 520, (x) => {
    x.fillStyle = "#141416"; x.beginPath(); x.roundRect(0, 0, 1300, 520, 18); x.fill();
    const rows = [["esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "⏻"], ["º", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "'", "¡", "⌫"], ["⇥", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "`", "+", "ç"], ["⇪", "A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ", "´", "⏎"], ["⇧", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "-", "⇧"], ["fn", "⌃", "⌥", "⌘", "", "⌘", "⌥", "◀", "▼", "▶"]];
    const widths = (r: number, i: number, n: number) => (r === 5 && i === 4 ? 5 : (r === 3 || r === 4) && (i === 0 || i === n - 1) ? (r === 4 ? 2.1 : 1.55) : r === 5 && (i === 3 || i === 5) ? 1.25 : 1);
    let y = 10;
    rows.forEach((row, r) => {
      const total = row.reduce((a, _, i) => a + widths(r, i, row.length), 0), h = r === 0 ? 55 : 87; let px = 10;
      row.forEach((k, i) => { const w = (1280 * widths(r, i, row.length)) / total; x.fillStyle = "#26262a"; x.beginPath(); x.roundRect(px + 4, y + 3, w - 8, h - 7, 10); x.fill(); x.fillStyle = "#e8e8ec"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${r === 0 ? 17 : 27}px ${font}`; x.fillText(k, px + w / 2, y + h / 2); px += w; });
      y += h;
    });
  });
  useFrame((_, dt) => { const open = THREE.MathUtils.smootherstep(progress.current, 0.03, 0.5); const to = -open * THREE.MathUtils.degToRad(100); lid.current!.rotation.x = placed.current ? THREE.MathUtils.damp(lid.current!.rotation.x, to, 8, dt) : to; placed.current = true; });
  const alu = "#e3e4e8";
  return (
    <group>
      <Slab w={3.2} d={2.2} t={0.11} r={0.13} position={[0, 0.066, 0]}><Metal c={alu} /></Slab>
      <mesh position={[0, 0.123, -0.37]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.85, 1.14]} /><meshStandardMaterial map={keyboard} roughness={0.55} /></mesh>
      {[-1.51, 1.51].map((a) => <mesh key={a} position={[a, 0.123, -0.37]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.085, 1.05]} /><meshStandardMaterial color="#8d8e93" roughness={0.8} /></mesh>)}
      <Slab w={1.34} d={0.76} t={0.006} r={0.05} position={[0, 0.123, 0.65]}><Metal c="#d3d4d9" r={0.18} /></Slab>
      <group ref={lid} position={[0, 0.17, -1.1]}>
        <Slab w={3.2} d={2.2} t={0.07} r={0.13} position={[0, 0, 1.1]}><Metal c={alu} /></Slab>
        <Slab w={3.13} d={2.13} t={0.006} r={0.11} position={[0, -0.036, 1.1]}><meshBasicMaterial color="#050506" /></Slab>
        <mesh position={[0, -0.046, 1.1]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3, 1.94]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
        <mesh position={[0, -0.048, 2.035]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.3, 0.07]} /><meshBasicMaterial color="#050506" /></mesh>
        <mesh position={[0, 0.037, 1.1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.55, 0.55]} /><meshBasicMaterial map={logo} transparent toneMapped={false} /></mesh>
      </group>
    </group>
  );
}

export function IPhone() {
  const face = useCanvas(390, 830, (x) => {
    x.beginPath(); x.roundRect(0, 0, 390, 830, 62); x.clip();
    const g = x.createLinearGradient(0, 0, 390, 830); g.addColorStop(0, "#c9b6ff"); g.addColorStop(0.55, "#ff9fc4"); g.addColorStop(1, "#ffd9a8");
    x.fillStyle = g; x.fillRect(0, 0, 390, 830);
    x.fillStyle = "#000"; x.beginPath(); x.roundRect(133, 20, 124, 36, 18); x.fill();
    x.fillStyle = "#fff"; x.textAlign = "center"; x.font = `600 26px ${font}`; x.fillText("sábado, 13 de diciembre", 195, 118); x.font = `700 124px ${font}`; x.fillText("13:13", 195, 230);
    x.fillStyle = "#ffffffd0"; x.beginPath(); x.roundRect(22, 560, 346, 108, 30); x.fill();
    x.fillStyle = "#34c759"; x.beginPath(); x.roundRect(40, 584, 60, 60, 15); x.fill();
    x.fillStyle = "#1c1c1e"; x.textAlign = "left"; x.font = `600 25px ${font}`; x.fillText("Melissa ♡", 118, 608); x.font = `400 24px ${font}`; x.fillText("¡abrí la compu!", 118, 642);
    x.fillStyle = "#00000055"; [70, 320].forEach((a) => { x.beginPath(); x.arc(a, 750, 33, 0, 7); x.fill(); });
    x.fillStyle = "#fff"; x.beginPath(); x.roundRect(130, 806, 130, 7, 4); x.fill();
  });
  return (
    <group position={[2.75, 0.055, 0.8]} rotation={[0, -0.28, 0]}>
      <Slab w={0.76} d={1.57} t={0.085} r={0.13}><Metal c="#e7b7c4" r={0.25} m={0.85} /></Slab>
      <Slab w={0.728} d={1.538} t={0.006} r={0.115} position={[0, 0.044, 0]}><meshPhysicalMaterial color="#050506" roughness={0.05} clearcoat={1} /></Slab>
      <mesh position={[0, 0.049, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.695, 1.48]} /><meshBasicMaterial map={face} transparent toneMapped={false} /></mesh>
      {[[-0.385, -0.38, 0.17], [-0.385, -0.16, 0.17], [0.385, -0.25, 0.26]].map(([a, z, l]) => <RoundedBox key={`${a}${z}`} args={[0.022, 0.035, l]} radius={0.01} position={[a, 0, z]}><Metal c="#d9a5b4" /></RoundedBox>)}
    </group>
  );
}

export function Turntable() {
  const cover = useTexture("/compu/lover.jpg", (t) => { const x = t as THREE.Texture; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; });
  const disc = useRef<THREE.Group>(null);
  const grooves = useCanvas(1024, 1024, (x) => {
    x.fillStyle = "#f58ab8"; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 70; i++) { x.strokeStyle = i % 2 ? "rgba(255,255,255,.22)" : "rgba(150,30,90,.2)"; x.lineWidth = 2; x.beginPath(); x.arc(512, 512, 200 + i * 4.3, 0, 7); x.stroke(); }
    for (let i = 0; i < 26; i++) { x.strokeStyle = "rgba(255,255,255,.13)"; x.lineWidth = 12 + Math.random() * 25; x.beginPath(); const a = Math.random() * 6.3; x.arc(512, 512, 220 + Math.random() * 270, a, a + 0.3 + Math.random()); x.stroke(); }
  });
  const arm = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.78, 0.68, -0.62), new THREE.Vector3(0.78, 0.68, -0.52), new THREE.Vector3(0.79, 0.67, -0.05), new THREE.Vector3(0.68, 0.63, 0.2), new THREE.Vector3(0.45, 0.55, 0.36)]), 64, 0.022, 12), []);
  useFrame((_, dt) => { disc.current!.rotation.y -= dt * 2.4; });
  const gold = <Metal c="#e8c58a" r={0.18} m={0.95} />;
  return (
    <group position={[-3, 0, -0.1]} rotation={[0, 0.3, 0]}>
      {/* funda */}
      <mesh position={[0.05, 0.95, -1.12]} rotation={[-0.14, 0, 0]}><boxGeometry args={[1.85, 1.85, 0.055]} />{[0, 1, 2, 3, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} color="#f3d9e6" />)}<meshBasicMaterial attach="material-4" map={cover} color="#e6e0e2" /></mesh>
      {/* patas, base de madera y tapa superior */}
      {[[-0.95, -0.7], [0.95, -0.7], [-0.95, 0.7], [0.95, 0.7]].map(([a, b]) => <mesh key={`${a}${b}`} position={[a, 0.045, b]}><cylinderGeometry args={[0.11, 0.09, 0.09, 32]} />{gold}</mesh>)}
      <Slab w={2.26} d={1.76} t={0.27} r={0.14} position={[0, 0.22, 0]}><meshPhysicalMaterial color="#b97855" roughness={0.45} clearcoat={0.6} /></Slab>
      <Slab w={2.2} d={1.7} t={0.05} r={0.12} position={[0, 0.375, 0]}><meshPhysicalMaterial color="#fdf1ee" roughness={0.28} clearcoat={0.8} /></Slab>
      {/* plato de aluminio y vinilo */}
      <mesh position={[-0.24, 0.435, 0]}><cylinderGeometry args={[0.79, 0.79, 0.075, 96]} /><Metal c="#cfd0d5" r={0.28} m={0.95} /></mesh>
      <group ref={disc} position={[-0.24, 0.488, 0]}>
        <mesh><cylinderGeometry args={[0.755, 0.755, 0.024, 96]} /><meshPhysicalMaterial color="#d9729d" roughness={0.3} clearcoat={1} /></mesh>
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.752, 96]} /><meshPhysicalMaterial map={grooves} roughness={0.22} metalness={0.2} clearcoat={1} /></mesh>
        <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.27, 64]} /><meshBasicMaterial map={cover} color="#e6e0e2" /></mesh>
        <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.018, 0.022, 0.1, 16]} /><Metal c="#eee" m={1} r={0.15} /></mesh>
      </group>
      {/* brazo: pivote, contrapeso, tubo y cápsula */}
      <mesh position={[0.78, 0.47, -0.5]}><cylinderGeometry args={[0.17, 0.19, 0.14, 48]} />{gold}</mesh>
      <mesh position={[0.78, 0.6, -0.5]}><cylinderGeometry args={[0.065, 0.065, 0.19, 32]} />{gold}</mesh>
      <mesh position={[0.78, 0.68, -0.7]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.085, 0.085, 0.16, 32]} />{gold}</mesh>
      <mesh geometry={arm}><Metal c="#eceef2" m={1} r={0.15} /></mesh>
      <RoundedBox args={[0.12, 0.07, 0.2]} radius={0.025} position={[0.41, 0.54, 0.4]} rotation={[0, -0.95, 0]}><Metal c="#2a2a2e" r={0.4} /></RoundedBox>
      {/* perillas */}
      {[0.52, 0.82].map((a) => <group key={a} position={[a, 0.44, 0.6]}><mesh><cylinderGeometry args={[0.095, 0.105, 0.085, 40]} />{gold}</mesh><mesh position={[0, 0.045, -0.055]}><boxGeometry args={[0.016, 0.006, 0.065]} /><meshBasicMaterial color="#5a3b30" /></mesh></group>)}
    </group>
  );
}

/* perfil torneado: puntos [radio, altura] */
const lathe = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 72);

/* barra con el corte diagonal de un labial nuevo; los triángulos sueltos dejan el filo marcado */
function bullet(r: number, h: number) {
  const side = new THREE.CylinderGeometry(r * 0.94, r, h, 72, 48, true);
  const p = side.attributes.position as THREE.BufferAttribute;
  const cut = (x: number) => h / 2 - ((x + r) / (2 * r)) * h * 0.5;
  for (let i = 0; i < p.count; i++) p.setY(i, Math.min(p.getY(i), cut(p.getX(i))));
  side.computeVertexNormals();
  const face = new THREE.CircleGeometry(r * 0.96, 72);
  const q = face.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), z = -q.getY(i), k = Math.hypot(x, z) / (r * 0.96);
    // el radio se ajusta a la altura del corte porque la barra se afina hacia arriba
    const s = 1 - 0.06 * ((cut(x) + h / 2) / h);
    q.setXYZ(i, x * s, cut(x * s) + (1 - k * k) * 0.012, z * s);
  }
  face.computeVertexNormals();
  return { side, face };
}

function Gold() { return <meshPhysicalMaterial color="#ffd89a" metalness={1} roughness={0.16} clearcoat={1} envMapIntensity={2.4} />; }
function Lacquer() { return <meshPhysicalMaterial color="#e8789f" metalness={0.45} roughness={0.14} clearcoat={1} clearcoatRoughness={0.04} envMapIntensity={1.6} />; }
function Wax() { return <meshPhysicalMaterial color="#c20f45" roughness={0.3} clearcoat={0.7} clearcoatRoughness={0.18} sheen={0.4} sheenColor="#ff8fae" side={THREE.DoubleSide} />; }

export function Lipstick() {
  const g = useMemo(() => ({
    base: lathe([[0, 0], [0.135, 0], [0.152, 0.014], [0.155, 0.03], [0.155, 0.43], [0.148, 0.445], [0.132, 0.45], [0, 0.45]]),
    collar: lathe([[0.132, 0.45], [0.134, 0.462], [0.128, 0.47], [0.128, 0.6], [0.121, 0.61], [0.108, 0.61], [0.108, 0.57]]),
    cap: lathe([[0.148, 0], [0.163, 0.008], [0.166, 0.025], [0.166, 0.55], [0.158, 0.578], [0.13, 0.592], [0, 0.596]]),
    inner: lathe([[0, 0.5], [0.148, 0.5], [0.148, 0]]),
    stick: bullet(0.102, 0.36),
  }), []);
  return (
    <group>
      <group position={[1.95, 0, 0.6]} scale={0.66}>
        <mesh geometry={g.base}><Lacquer /></mesh>
        {[0.035, 0.405].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.158, 0.158, 0.022, 72, 1, true]} /><Gold /></mesh>)}
        <mesh geometry={g.collar}><Gold /></mesh>
        <group position={[0, 0.75, 0]} rotation={[0, -0.9, 0]}>
          <mesh geometry={g.stick.side}><Wax /></mesh>
          <mesh geometry={g.stick.face}><Wax /></mesh>
        </group>
      </group>
      {/* tapa acostada, con la boca a la vista */}
      <group position={[1.72, 0.11, 1.12]} rotation={[0, 0.42, 0]}>
        <group rotation={[0, 0, -Math.PI / 2]} scale={0.66}>
          <mesh geometry={g.cap}><Lacquer /></mesh>
          <mesh geometry={g.inner}><meshStandardMaterial color="#8a6a45" metalness={0.8} roughness={0.4} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.169, 0.169, 0.045, 72, 1, true]} /><Gold /></mesh>
        </group>
      </group>
    </group>
  );
}
