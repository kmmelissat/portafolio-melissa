"use client";
import { Html } from "@react-three/drei";
import { RoundedBox } from "./RoundedBox";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import { useCanvas } from "./Room";
import { useBitmaps } from "./bitmap";
import { ALBUMS, paintCover, usePlayer } from "./music";
import { W, H, SCALE, LW, LH, paint, paintLaptop, loadAssets } from "./PhoneFace";

const Metal = ({ c, r = 0.3, m = 0.7, rm }: { c: string; r?: number; m?: number; rm?: THREE.Texture }) => <meshPhysicalMaterial color={c} roughness={r} metalness={m} clearcoat={0.3} roughnessMap={rm ?? null} />;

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

/* closed: en el celular la laptop nunca se abre, así que su pantalla, teclado y vidrio no se ven: ni se dibujan ni se montan */
export function MacBook({ progress, closed = false }: { progress: React.RefObject<number>; closed?: boolean }) {
  const lid = useRef<THREE.Group>(null), placed = useRef(false);
  const screen = useCanvas(closed ? 4 : 1600, closed ? 4 : 1036, (x) => { x.fillStyle = "#45413f"; x.fillRect(0, 0, 1600, 1036); });
  // el escritorio de la laptop, igual que el que aparece al abrirla (fondo, widgets, apps y dock)
  useEffect(() => {
    if (closed) return;
    let alive = true;
    Promise.all([loadAssets(), document.fonts.ready]).then(([a]) => {
      if (!alive) return;
      const x = (screen.image as HTMLCanvasElement).getContext("2d")!;
      x.setTransform(1600 / LW, 0, 0, 1036 / LH, 0, 0); paintLaptop(x, a); screen.needsUpdate = true;
    });
    return () => { alive = false; };
  }, [screen]);
  const logo = useCanvas(256, 256, (x) => {
    x.fillStyle = "#fff"; x.font = `200px ${font}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("", 128, 128);
  });
  /* pegatinas de la tapa: una sola textura transparente (a 2x para que se lean nítidas); el centro queda libre para el logo.
     cada una: sombrita, borde blanco troquelado, dibujo y brillo. Sin x.filter: las sombras son la misma figura corrida */
  const stickers = useCanvas(2048, 1408, (x) => {
    x.scale(2, 2);
    const sticker = (cx: number, cy: number, rot: number, k: number, shape: () => void, art: () => void) => {
      x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(k, k); x.lineJoin = "round";
      x.save(); x.translate(3, 5); shape(); x.lineWidth = 26; x.strokeStyle = x.fillStyle = "rgba(90,40,50,0.16)"; x.stroke(); x.fill(); x.restore();
      shape(); x.lineWidth = 24; x.strokeStyle = x.fillStyle = "#ffffff"; x.stroke(); x.fill();
      x.save(); shape(); x.clip(); art();
      // brillo de vinil: franja diagonal clara
      x.fillStyle = "rgba(255,255,255,0.22)"; x.beginPath(); x.moveTo(-200, -60); x.lineTo(200, -200); x.lineTo(200, -150); x.lineTo(-200, -10); x.fill();
      x.restore(); x.restore();
    };
    const txt = (t: string, px: number, c: string, y = 0, w = "800") => { x.fillStyle = c; x.font = `${w} ${px}px ${font}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 0, y); };

    // 1. código: cuadro lila con degradado
    const sq = () => { x.beginPath(); x.roundRect(-78, -78, 156, 156, 34); };
    sticker(120, 110, -0.16, 0.5, sq, () => {
      const g = x.createLinearGradient(-78, -78, 78, 78); g.addColorStop(0, "#c9b6ff"); g.addColorStop(1, "#8f6cf0"); x.fillStyle = g; x.fillRect(-90, -90, 180, 180);
      txt("</>", 62, "#ffffff", -4);
    });

    // 2. cerezas
    const cherries = () => { x.beginPath(); x.arc(-34, 30, 44, 0, Math.PI * 2); x.moveTo(78, 38); x.arc(34, 38, 44, 0, Math.PI * 2); x.moveTo(-34, 0); x.quadraticCurveTo(-10, -70, 30, -82); x.lineTo(40, -60); x.quadraticCurveTo(20, -40, 34, 0); x.closePath(); };
    sticker(290, 90, 0.12, 0.5, cherries, () => {
      x.fillStyle = "#ff5c7a"; x.beginPath(); x.arc(-34, 30, 44, 0, Math.PI * 2); x.arc(34, 38, 44, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "#3fa86b"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.moveTo(-34, -8); x.quadraticCurveTo(-10, -62, 34, -74); x.moveTo(34, 0); x.quadraticCurveTo(26, -40, 34, -74); x.stroke();
      x.fillStyle = "#6cc98f"; x.beginPath(); x.ellipse(52, -76, 22, 10, -0.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = "rgba(255,255,255,0.7)"; x.beginPath(); x.arc(-48, 14, 9, 0, Math.PI * 2); x.arc(20, 22, 9, 0, Math.PI * 2); x.fill();
    });

    // 3. margarita sonriente
    const flower = () => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; x.moveTo(Math.cos(a) * 70 + 38, Math.sin(a) * 70); x.arc(Math.cos(a) * 70, Math.sin(a) * 70, 38, 0, Math.PI * 2); } x.moveTo(52, 0); x.arc(0, 0, 52, 0, Math.PI * 2); };
    sticker(900, 120, 0.2, 0.48, flower, () => {
      x.fillStyle = "#ffffff"; x.fillRect(-120, -120, 240, 240);
      x.fillStyle = "#ffd7e4"; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; x.beginPath(); x.arc(Math.cos(a) * 70, Math.sin(a) * 70, 30, 0, Math.PI * 2); x.fill(); }
      x.fillStyle = "#ffc857"; x.beginPath(); x.arc(0, 0, 50, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#5a3b30"; x.beginPath(); x.arc(-16, -8, 6, 0, Math.PI * 2); x.arc(16, -8, 6, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "#5a3b30"; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.arc(0, 4, 18, 0.3, Math.PI - 0.3); x.stroke();
      x.fillStyle = "rgba(251,157,156,0.8)"; x.beginPath(); x.ellipse(-30, 12, 9, 5, 0, 0, Math.PI * 2); x.ellipse(30, 12, 9, 5, 0, 0, Math.PI * 2); x.fill();
    });

    // 4. globo de diálogo "hola!"
    const bubble = () => { x.beginPath(); x.roundRect(-115, -55, 230, 100, 50); x.moveTo(-50, 40); x.lineTo(-78, 82); x.lineTo(-12, 44); x.closePath(); };
    sticker(150, 600, -0.1, 0.5, bubble, () => { x.fillStyle = "#fb9d9c"; x.fillRect(-140, -80, 280, 180); txt("hola!", 58, "#ffffff", -6, "900"); });

    // 5. arcoíris
    const arc = () => { x.beginPath(); x.arc(0, 30, 95, Math.PI, 0); x.lineTo(95, 50); x.lineTo(-95, 50); x.closePath(); };
    sticker(540, 615, 0.05, 0.45, arc, () => {
      x.fillStyle = "#fffaf6"; x.fillRect(-110, -80, 220, 140);
      ["#ff8fa3", "#ffc857", "#9fd8b4", "#7fb8ff"].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 15; x.beginPath(); x.arc(0, 40, 82 - i * 17, Math.PI, 0); x.stroke(); });
      x.fillStyle = "#ffffff"; x.beginPath(); x.arc(-62, 42, 22, 0, Math.PI * 2); x.arc(-38, 36, 26, 0, Math.PI * 2); x.arc(62, 42, 22, 0, Math.PI * 2); x.arc(38, 36, 26, 0, Math.PI * 2); x.fill();
    });

    // 6. destello de 4 puntas
    const spark = () => { x.beginPath(); x.moveTo(0, -78); x.quadraticCurveTo(10, -10, 78, 0); x.quadraticCurveTo(10, 10, 0, 78); x.quadraticCurveTo(-10, 10, -78, 0); x.quadraticCurveTo(-10, -10, 0, -78); x.closePath(); };
    sticker(940, 400, 0.25, 0.45, spark, () => { const g = x.createRadialGradient(0, 0, 4, 0, 0, 80); g.addColorStop(0, "#fff3b8"); g.addColorStop(1, "#ffb84d"); x.fillStyle = g; x.fillRect(-90, -90, 180, 180); });
  });
  // tu logo y tu sello como pegatinas: los SVG llegan después, se pintan encima en la misma textura
  useEffect(() => {
    let alive = true;
    const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    // pinta la silueta de la imagen de un solo color (los SVG vienen en negro)
    const tint = (img: HTMLImageElement, w: number, h: number, c: string) => {
      const t = document.createElement("canvas"); t.width = Math.ceil(w * 2); t.height = Math.ceil(h * 2);
      const g = t.getContext("2d")!; g.drawImage(img, 0, 0, t.width, t.height); g.globalCompositeOperation = "source-in"; g.fillStyle = c; g.fillRect(0, 0, t.width, t.height); return t;
    };
    Promise.all([load("/compu/logo.svg"), load("/compu/sello.svg")]).then(([logo, sello]) => {
      if (!alive) return;
      const x = (stickers.image as HTMLCanvasElement).getContext("2d")!; x.setTransform(2, 0, 0, 2, 0, 0); x.lineJoin = "round";
      // logo: pastilla blanca troquelada con el nombre en coral oscuro
      x.save(); x.translate(255, 345); x.rotate(-0.07);
      const pill = () => { x.beginPath(); x.roundRect(-112, -42, 224, 84, 42); };
      x.save(); x.translate(2, 4); pill(); x.lineWidth = 14; x.strokeStyle = x.fillStyle = "rgba(90,40,50,0.16)"; x.stroke(); x.fill(); x.restore();
      pill(); x.lineWidth = 12; x.strokeStyle = "#ffffff"; x.stroke(); x.fillStyle = "#fffaf6"; x.fill();
      const lw = 180, lh = (lw * 323) / 1001; x.drawImage(tint(logo, lw, lh, "#e0707a"), -lw / 2, -lh / 2, lw, lh);
      x.restore();
      // sello: la silueta en blanco un poco más grande hace de borde troquelado
      x.save(); x.translate(790, 560); x.rotate(0.18);
      const sw = 110, sh = (sw * 549) / 541, b = 1.16;
      x.drawImage(tint(sello, sw * b, sh * b, "rgba(90,40,50,0.16)"), (-sw * b) / 2 + 2, (-sh * b) / 2 + 4, sw * b, sh * b);
      x.drawImage(tint(sello, sw * b, sh * b, "#ffffff"), (-sw * b) / 2, (-sh * b) / 2, sw * b, sh * b);
      x.drawImage(tint(sello, sw, sh, "#fb9d9c"), -sw / 2, -sh / 2, sw, sh);
      x.restore();
      stickers.needsUpdate = true;
    }).catch(() => {});
    return () => { alive = false; };
  }, [stickers]);
  /* distribución de teclas en px del canvas (1300x520); se usa para las teclas 3D y para sus letras */
  const keys = useMemo(() => {
    const rows = [["esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "⏻"], ["º", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "'", "¡", "⌫"], ["⇥", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "`", "+", "ç"], ["⇪", "A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ", "´", "⏎"], ["⇧", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "-", "⇧"], ["fn", "⌃", "⌥", "⌘", "", "⌘", "⌥", "◀", "▼", "▶"]];
    const widths = (r: number, i: number, n: number) => (r === 5 && i === 4 ? 5 : (r === 3 || r === 4) && (i === 0 || i === n - 1) ? (r === 4 ? 2.1 : 1.55) : r === 5 && (i === 3 || i === 5) ? 1.25 : 1);
    const out: { k: string; x: number; y: number; w: number; h: number; small: boolean }[] = [];
    let y = 10;
    rows.forEach((row, r) => {
      const total = row.reduce((a, _, i) => a + widths(r, i, row.length), 0), h = r === 0 ? 55 : 87; let px = 10;
      row.forEach((k, i) => { const w = (1280 * widths(r, i, row.length)) / total; out.push({ k, x: px + 4, y: y + 3, w: w - 8, h: h - 7, small: r === 0 }); px += w; });
      y += h;
    });
    return out;
  }, []);
  const keyboard = useCanvas(closed ? 4 : 1300, closed ? 4 : 520, (x) => {
    x.fillStyle = "#0b0b0d"; x.beginPath(); x.roundRect(0, 0, 1300, 520, 18); x.fill();
  });
  const legends = useCanvas(closed ? 4 : 1300, closed ? 4 : 520, (x) => {
    x.fillStyle = "#e8e8ec"; x.textAlign = "center"; x.textBaseline = "middle";
    keys.forEach((k) => { x.font = `${k.small ? 17 : 27}px ${font}`; x.fillText(k.k, k.x + k.w / 2, k.y + k.h / 2); });
  });
  const KW = 2.85, KD = 1.14, KZ = -0.37, KEY_H = 0.012;
  const keyMesh = useRef<THREE.InstancedMesh>(null);
  const keyGeo = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.18), []);
  useEffect(() => {
    if (!keyMesh.current) return;
    const m = new THREE.Matrix4();
    keys.forEach((k, i) => {
      const cx = ((k.x + k.w / 2) / 1300 - 0.5) * KW, cz = KZ + ((k.y + k.h / 2) / 520 - 0.5) * KD;
      m.compose(new THREE.Vector3(cx, 0.123 + KEY_H / 2, cz), new THREE.Quaternion(), new THREE.Vector3((k.w / 1300) * KW, KEY_H, (k.h / 520) * KD));
      keyMesh.current!.setMatrixAt(i, m);
    });
    keyMesh.current!.instanceMatrix.needsUpdate = true;
  }, [keys]);
  useFrame((_, dt) => { const open = THREE.MathUtils.smootherstep(progress.current, 0.03, 0.5); const to = -open * THREE.MathUtils.degToRad(100); lid.current!.rotation.x = placed.current ? THREE.MathUtils.damp(lid.current!.rotation.x, to, 8, dt) : to; placed.current = true; });
  const alu = "#e3e4e8";
  /* aluminio cepillado: rayitas horizontales en el mapa de rugosidad */
  const brushed = useCanvas(512, 512, (x) => {
    x.fillStyle = "#b4b4b4"; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { const v = 140 + ((i * 7919) % 90); x.fillStyle = `rgb(${v},${v},${v})`; x.globalAlpha = 0.35; x.fillRect(((i * 104729) % 512) - 60, (i * 31) % 512, 80 + ((i * 13) % 260), 1); }
  }, [2, 2]);
  useEffect(() => { brushed.colorSpace = THREE.NoColorSpace; brushed.needsUpdate = true; }, [brushed]);
  /* rejilla de bocina: puntitos en una tira oscura */
  const grille = useCanvas(32, 512, (x) => {
    x.fillStyle = "#c9cacf"; x.fillRect(0, 0, 32, 512); x.fillStyle = "#3a3a3e";
    for (let y = 4; y < 512; y += 9) for (let c = 0; c < 3; c++) { x.beginPath(); x.arc(6 + c * 10 + ((y / 9) % 2) * 4, y, 2.2, 0, 7); x.fill(); }
  });
  const dark = <meshStandardMaterial color="#1c1c1f" roughness={0.6} />;
  return (
    <group>
      <Slab w={3.2} d={2.2} t={0.11} r={0.13} position={[0, 0.066, 0]}><Metal c={alu} rm={brushed} r={1} /></Slab>
      {/* patitas de goma */}
      {[[-1.35, -0.85], [1.35, -0.85], [-1.35, 0.85], [1.35, 0.85]].map(([a, b]) => <mesh key={`${a}${b}`} position={[a, 0.006, b]}><cylinderGeometry args={[0.07, 0.07, 0.012, 24]} />{dark}</mesh>)}
      {/* puertos: MagSafe + 2 USB-C a la izquierda, audífonos a la derecha */}
      {[-0.75, -0.42, -0.25].map((z, i) => <RoundedBox key={z} args={[0.012, 0.032, i === 0 ? 0.15 : 0.1]} radius={0.005} position={[-1.597, 0.066, z]}>{dark}</RoundedBox>)}
      <mesh position={[1.597, 0.066, -0.7]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, 0.012, 20]} />{dark}</mesh>
      {/* hueco para abrir la tapa */}
      <mesh position={[0, 0.1215, 1.075]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.45, 0.04]} /><meshStandardMaterial color="#c4c5ca" roughness={0.5} metalness={0.6} /></mesh>
      {/* bisagra */}
      <mesh position={[0, 0.135, -1.06]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 2.6, 32]} /><Metal c="#2b2b2f" r={0.45} m={0.6} /></mesh>
      {!closed && <>
      <mesh position={[0, 0.123, -0.37]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.85, 1.14]} /><meshStandardMaterial map={keyboard} roughness={0.8} /></mesh>
      <instancedMesh ref={keyMesh} args={[keyGeo, undefined, keys.length]}><meshStandardMaterial color="#232327" roughness={0.6} /></instancedMesh>
      <mesh position={[0, 0.123 + KEY_H + 0.0005, KZ]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[KW, KD]} /><meshBasicMaterial map={legends} transparent toneMapped={false} depthWrite={false} /></mesh>
      {[-1.51, 1.51].map((a) => <mesh key={a} position={[a, 0.123, -0.37]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.085, 1.05]} /><meshStandardMaterial map={grille} roughness={0.7} /></mesh>)}
      <Slab w={1.34} d={0.76} t={0.006} r={0.05} position={[0, 0.123, 0.65]}><Metal c="#d3d4d9" r={0.18} /></Slab>
      </>}
      <group ref={lid} position={[0, 0.185, -1.1]}>
        <Slab w={3.2} d={2.2} t={0.07} r={0.13} position={[0, 0, 1.1]}><Metal c={alu} rm={brushed} r={1} /></Slab>
        <Slab w={3.13} d={2.13} t={0.006} r={0.11} position={[0, -0.036, 1.1]}><meshBasicMaterial color="#050506" /></Slab>
        {!closed && <>
        <mesh position={[0, -0.046, 1.1]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3, 1.94]} /><meshBasicMaterial map={screen} toneMapped={false} /></mesh>
        {/* vidrio: refleja el entorno encima de la imagen */}
        <mesh position={[0, -0.0465, 1.1]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3, 1.94]} /><meshPhysicalMaterial color="#000" transparent opacity={0.12} roughness={0.04} clearcoat={1} envMapIntensity={3} depthWrite={false} /></mesh>
        <mesh position={[0, -0.048, 2.035]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.3, 0.07]} /><meshBasicMaterial color="#050506" /></mesh>
        </>}
        {/* pegatinas: debajo del logo y sin escribir profundidad, para no pelear con él */}
        <mesh position={[0, 0.0365, 1.1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3, 2.06]} /><meshStandardMaterial map={stickers} transparent roughness={0.35} depthWrite={false} /></mesh>
        <mesh position={[0, 0.037, 1.1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.55, 0.55]} /><meshBasicMaterial map={logo} transparent toneMapped={false} /></mesh>
      </group>
    </group>
  );
}

/* en pantallas grandes el iPhone se puede tocar para ver la versión móvil del portafolio */
export function IPhone({ onOpen, label }: { onOpen?: () => void; label?: string }) {
  const [hover, setHover] = useState(false);
  const face = useCanvas(W * SCALE, H * SCALE, (x) => { x.scale(SCALE, SCALE); paint(x, { icons: {} }); });
  // fondo, apps y dock llegan después de dibujar el primer cuadro
  useEffect(() => {
    let alive = true;
    loadAssets().then((a) => { if (!alive) return; const x = (face.image as HTMLCanvasElement).getContext("2d")!; x.setTransform(SCALE, 0, 0, SCALE, 0, 0); x.clearRect(0, 0, W, H); paint(x, a); face.needsUpdate = true; });
    return () => { alive = false; };
  }, [face]);
  return (
    <group position={[2.75, 0.055, 1.2]} rotation={[0, -0.28, 0]} {...(onOpen && {
      // la pantalla del cel tapa el 3D y el puntero nunca "sale": limpiar aquí la etiqueta y el cursor
      onClick: (e: { stopPropagation: () => void }) => { e.stopPropagation(); setHover(false); document.body.style.cursor = ""; onOpen(); },
      onPointerOver: (e: { stopPropagation: () => void }) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; },
      onPointerOut: () => { setHover(false); document.body.style.cursor = ""; },
    })}>
      {onOpen && hover && <Html position={[0, 0.25, -0.9]} center zIndexRange={[3, 0]} style={{ pointerEvents: "none" }}><div className="phoneTip">📱 {label}</div></Html>}
      <Slab w={0.76} d={1.57} t={0.085} r={0.13}><Metal c="#e7b7c4" r={0.25} m={0.85} /></Slab>
      <Slab w={0.728} d={1.538} t={0.006} r={0.115} position={[0, 0.044, 0]}><meshPhysicalMaterial color="#050506" roughness={0.05} clearcoat={1} /></Slab>
      <mesh position={[0, 0.049, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.695, 1.48]} /><meshBasicMaterial map={face} transparent toneMapped={false} /></mesh>
      {[[-0.385, -0.38, 0.17], [-0.385, -0.16, 0.17], [0.385, -0.25, 0.26]].map(([a, z, l]) => <RoundedBox key={`${a}${z}`} args={[0.022, 0.035, l]} radius={0.01} position={[a, 0, z]}><Metal c="#d9a5b4" /></RoundedBox>)}
    </group>
  );
}

/* icono dibujado para la tapa de un botón */
function iconTex(kind: "prev" | "next" | "play" | "stop") {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!;
  x.fillStyle = "#5a3b30"; x.beginPath();
  if (kind === "play") { x.moveTo(48, 34); x.lineTo(98, 64); x.lineTo(48, 94); }
  else if (kind === "stop") x.roundRect(42, 42, 44, 44, 6);
  else { const s = kind === "next" ? 1 : -1; x.save(); x.translate(64, 64); x.scale(s, 1); x.moveTo(-34, -28); x.lineTo(6, 0); x.lineTo(-34, 28); x.moveTo(0, -28); x.lineTo(28, 0); x.lineTo(0, 28); x.restore(); }
  x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* notitas que salen flotando del disco mientras suena */
function Notes() {
  const g = useRef<THREE.Group>(null);
  const tex = useMemo(() => ["♪", "♫", "♬"].map((n) => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!; x.fillStyle = "#ff5c9d"; x.font = "100px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }), []);
  useFrame((s) => {
    g.current!.children.forEach((o, i) => {
      const t = (s.clock.elapsedTime * 0.35 + i / 5) % 1, sp = o as THREE.Sprite;
      sp.position.set(-0.24 + Math.sin(t * 6 + i * 2) * 0.25 + (i - 2) * 0.12, 0.6 + t * 1.4, Math.cos(i * 1.7) * 0.3);
      (sp.material as THREE.SpriteMaterial).opacity = Math.sin(t * Math.PI);
      sp.scale.setScalar(0.16 + t * 0.1);
    });
  });
  return <group ref={g}>{Array.from({ length: 5 }, (_, i) => <sprite key={i}><spriteMaterial map={tex[i % 3]} transparent depthWrite={false} /></sprite>)}</group>;
}

/* botón físico: se hunde al hacer clic y brilla al pasar el puntero */
function Press({ position, icon, onPress, r = 0.095, tip, onTip, pulse }: { position: [number, number, number]; icon: THREE.Texture; onPress: () => void; r?: number; tip: string; onTip: (t: string | null) => void; pulse?: boolean }) {
  const cap = useRef<THREE.Group>(null), mat = useRef<THREE.MeshPhysicalMaterial>(null), down = useRef(0), [hover, setHover] = useState(false);
  useFrame((s, dt) => {
    down.current = THREE.MathUtils.damp(down.current, 0, 10, dt); cap.current!.position.y = -down.current * 0.03;
    // late suave para invitar a tocarlo
    mat.current!.emissiveIntensity = hover ? 0.45 : pulse ? 0.25 + Math.sin(s.clock.elapsedTime * 3) * 0.25 : 0;
  });
  return (
    <group position={position}
      onClick={(e) => { e.stopPropagation(); down.current = 1; onPress(); }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); onTip(tip); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); onTip(null); document.body.style.cursor = ""; }}>
      <mesh><cylinderGeometry args={[r * 1.18, r * 1.25, 0.03, 40]} /><Metal c="#e8c58a" r={0.18} m={0.95} /></mesh>
      <group ref={cap}>
        <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[r, r * 1.04, 0.07, 40]} /><meshPhysicalMaterial ref={mat} color={hover ? "#fff6f0" : "#f7e3dc"} emissive="#ff6fa8" roughness={0.3} clearcoat={1} /></mesh>
        <mesh position={[0, 0.081, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r * 0.8, 32]} /><meshBasicMaterial map={icon} transparent /></mesh>
      </group>
    </group>
  );
}

export function Turntable({ playing, album, onToggle, onNext, onPrev }: { playing: boolean; album: number; onToggle: () => void; onNext: () => void; onPrev: () => void }) {
  const icons = useMemo(() => ({ prev: iconTex("prev"), next: iconTex("next"), play: iconTex("play"), stop: iconTex("stop") }), []);
  const setTip = usePlayer((s) => s.setTip);
  /* el globito es HTML fuera del canvas: aquí solo se calcula dónde cae en pantalla */
  const root = useRef<THREE.Group>(null), tipW = useRef({ n: 0, w: 0 }), anchor = useMemo(() => new THREE.Vector3(), []), { camera, size } = useThree();
  const photos = useBitmaps(ALBUMS.flatMap((a) => (a.img ? [a.img] : [])), (x) => { x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; });
  const covers = useMemo(() => { let n = 0; return ALBUMS.map((a) => {
    if (a.img) return photos[n++];
    const c = document.createElement("canvas"); c.width = c.height = 512; paintCover(c.getContext("2d")!, a);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }); }, [photos]);
  const al = ALBUMS[album], cover = covers[album];
  const disc = useRef<THREE.Group>(null), arm = useRef<THREE.Group>(null), speed = useRef(0);
  const grooves = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d")!;
    x.fillStyle = "#fff"; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 70; i++) { x.strokeStyle = i % 2 ? "rgba(255,255,255,.5)" : "rgba(60,60,60,.25)"; x.lineWidth = 2; x.beginPath(); x.arc(512, 512, 200 + i * 4.3, 0, 7); x.stroke(); }
    for (let i = 0; i < 26; i++) { x.strokeStyle = "rgba(255,255,255,.3)"; x.lineWidth = 12 + ((i * 37) % 25); x.beginPath(); const a = (i * 2.4) % 6.3; x.arc(512, 512, 220 + ((i * 97) % 270), a, a + 0.3 + ((i * 13) % 10) / 10); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  const tube = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.78, 0.68, -0.62), new THREE.Vector3(0.78, 0.68, -0.52), new THREE.Vector3(0.79, 0.67, -0.05), new THREE.Vector3(0.68, 0.63, 0.2), new THREE.Vector3(0.45, 0.55, 0.36)]), 64, 0.022, 12), []);
  useFrame((_, dt) => {
    speed.current = THREE.MathUtils.damp(speed.current, playing ? 2.4 : 0, 2.5, dt);
    disc.current!.rotation.y -= dt * speed.current;
    arm.current!.rotation.y = THREE.MathUtils.damp(arm.current!.rotation.y, playing ? 0 : 0.45, 4, dt);
    const el = document.getElementById("ttTip");
    if (el) { anchor.set(0, 1.15, 0.5); root.current!.localToWorld(anchor).project(camera); // el globito se centra en x: en pantallas angostas se mantiene dentro de la vista en vez de salirse por el borde
      // medir el ancho cuesta un recálculo de layout: solo cada ~20 cuadros (el texto cambia poco)
      if (tipW.current.n++ % 20 === 0) tipW.current.w = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
      const half = tipW.current.w, x = Math.min(Math.max(((anchor.x + 1) / 2) * size.width, half / 2 + 8), size.width - half / 2 - 8);
      el.style.transform = `translate(${x}px, ${((1 - anchor.y) / 2) * size.height}px)`; }
  });
  const gold = <Metal c="#e8c58a" r={0.18} m={0.95} />;
  const hint = (t: string) => ({ onPointerOver: (e: { stopPropagation: () => void }) => { e.stopPropagation(); setTip(t); document.body.style.cursor = "pointer"; }, onPointerOut: () => { setTip(null); document.body.style.cursor = ""; } });
  const click = (f: () => void) => (e: { stopPropagation: () => void }) => { e.stopPropagation(); f(); };
  return (
    <group ref={root} position={[-3.3, 0, -0.1]} rotation={[0, 0.3, 0]} scale={0.8}>
      {/* funda: clic = siguiente álbum */}
      <mesh position={[0.05, 0.95, -1.12]} rotation={[-0.14, 0, 0]} onClick={click(onNext)} {...hint("⏭  Cambiar de álbum")}><boxGeometry args={[1.85, 1.85, 0.055]} />{[0, 1, 2, 3, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} color="#f3d9e6" />)}<meshBasicMaterial attach="material-4" map={cover} color="#e6e0e2" /></mesh>
      {/* patas, base de madera y tapa superior */}
      {[[-0.95, -0.7], [0.95, -0.7], [-0.95, 0.7], [0.95, 0.7]].map(([a, b]) => <mesh key={`${a}${b}`} position={[a, 0.045, b]}><cylinderGeometry args={[0.11, 0.09, 0.09, 32]} />{gold}</mesh>)}
      <Slab w={2.26} d={1.76} t={0.27} r={0.14} position={[0, 0.22, 0]}><meshPhysicalMaterial color="#b97855" roughness={0.45} clearcoat={0.6} /></Slab>
      <Slab w={2.2} d={1.7} t={0.05} r={0.12} position={[0, 0.375, 0]}><meshPhysicalMaterial color="#fdf1ee" roughness={0.28} clearcoat={0.8} /></Slab>
      {/* botonera: anterior, play/stop y siguiente, con luz de encendido */}
      <Press position={[0.2, 0.4, 0.6]} icon={icons.prev} onPress={onPrev} r={0.075} tip="⏮  Álbum anterior" onTip={setTip} />
      <Press position={[0.52, 0.4, 0.6]} icon={playing ? icons.stop : icons.play} onPress={onToggle} r={0.1} tip={playing ? "■  Detener" : "▶  Reproducir"} onTip={setTip} pulse={!playing} />
      <Press position={[0.84, 0.4, 0.6]} icon={icons.next} onPress={onNext} r={0.075} tip="⏭  Siguiente álbum" onTip={setTip} />
      <mesh position={[0.52, 0.402, 0.78]}><sphereGeometry args={[0.02, 12, 12]} /><meshBasicMaterial color={playing ? [3, 0.6, 1.2] : "#7a5a60"} toneMapped={false} /></mesh>
      {playing && <Notes />}
      {/* plato y vinilo: clic = play / pausa */}
      <group onClick={click(onToggle)} {...hint(playing ? "■  Detener" : "▶  Reproducir")}>
        <mesh position={[-0.24, 0.435, 0]}><cylinderGeometry args={[0.79, 0.79, 0.075, 96]} /><Metal c="#cfd0d5" r={0.28} m={0.95} /></mesh>
        <group ref={disc} position={[-0.24, 0.488, 0]}>
          <mesh><cylinderGeometry args={[0.755, 0.755, 0.024, 96]} /><meshPhysicalMaterial color={al.disc} roughness={0.3} clearcoat={1} /></mesh>
          <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.752, 96]} /><meshPhysicalMaterial map={grooves} color={al.vinyl} roughness={0.22} metalness={0.2} clearcoat={1} /></mesh>
          <mesh position={[0, 0.017, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.27, 64]} /><meshBasicMaterial map={cover} color="#e6e0e2" /></mesh>
          <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.018, 0.022, 0.1, 16]} /><Metal c="#eee" m={1} r={0.15} /></mesh>
        </group>
      </group>
      {/* brazo: pivote, contrapeso, tubo y cápsula; gira sobre el disco cuando suena */}
      <mesh position={[0.78, 0.47, -0.5]}><cylinderGeometry args={[0.17, 0.19, 0.14, 48]} />{gold}</mesh>
      <mesh position={[0.78, 0.6, -0.5]}><cylinderGeometry args={[0.065, 0.065, 0.19, 32]} />{gold}</mesh>
      <group ref={arm} position={[0.78, 0, -0.5]} rotation={[0, 0.45, 0]}>
        <group position={[-0.78, 0, 0.5]}>
          <mesh position={[0.78, 0.68, -0.7]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.085, 0.085, 0.16, 32]} />{gold}</mesh>
          <mesh geometry={tube}><Metal c="#eceef2" m={1} r={0.15} /></mesh>
          <RoundedBox args={[0.12, 0.07, 0.2]} radius={0.025} position={[0.41, 0.54, 0.4]} rotation={[0, -0.95, 0]}><Metal c="#2a2a2e" r={0.4} /></RoundedBox>
        </group>
      </group>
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
      <group position={[2.55, 0, -0.85]} scale={0.66}>
        <mesh geometry={g.base}><Lacquer /></mesh>
        {[0.035, 0.405].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.158, 0.158, 0.022, 72, 1, true]} /><Gold /></mesh>)}
        <mesh geometry={g.collar}><Gold /></mesh>
        <group position={[0, 0.75, 0]} rotation={[0, -0.9, 0]}>
          <mesh geometry={g.stick.side}><Wax /></mesh>
          <mesh geometry={g.stick.face}><Wax /></mesh>
        </group>
      </group>
      {/* tapa acostada, con la boca a la vista */}
      <group position={[2.2, 0.11, -0.15]} rotation={[0, 0.42, 0]}>
        <group rotation={[0, 0, -Math.PI / 2]} scale={0.66}>
          <mesh geometry={g.cap}><Lacquer /></mesh>
          <mesh geometry={g.inner}><meshStandardMaterial color="#8a6a45" metalness={0.8} roughness={0.4} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.169, 0.169, 0.045, 72, 1, true]} /><Gold /></mesh>
        </group>
      </group>
    </group>
  );
}
