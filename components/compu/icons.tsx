"use client";
import { useId } from "react";

/* Íconos ilustrados por capas: fondo con degradado, objeto con volumen y sombra propia.
   g(nombre) apunta a un degradado; useId evita choques cuando el ícono se repite. */
type G = (name: string) => string;
const grad = (id: string, a: string, b: string, side = false) => <linearGradient key={id} id={id} x1="0" y1="0" x2={side ? 1 : 0} y2={side ? 0 : 1}><stop stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>;

function Art({ colors, tile = true, children }: { colors: Record<string, [string, string, boolean?]>; tile?: boolean; children: (g: G) => React.ReactNode }) {
  const u = useId().replace(/[^a-z0-9]/gi, "");
  const g: G = (n) => `url(#${u}${n})`;
  return (
    <svg viewBox="0 0 100 100" aria-hidden>
      <defs>
        {Object.entries(colors).map(([n, [a, b, s]]) => grad(u + n, a, b, s))}
        <filter id={`${u}s`} x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="2.6" floodColor="#1a0b2e" floodOpacity=".32" /></filter>
      </defs>
      {tile && <><rect width="100" height="100" rx="23" fill={g("bg")} /><rect x=".5" y=".5" width="99" height="99" rx="22.5" fill="none" stroke="#fff" strokeOpacity=".28" /></>}
      <g filter={`url(#${u}s)`}>{children(g)}</g>
    </svg>
  );
}

const icons: Record<string, () => React.ReactNode> = {
  finder: () => <Art colors={{ bg: ["#f6fbff", "#cfe4f8"], l: ["#43c6ff", "#1668e8"] }}>{(g) => <>
    <path d="M23 0h35C47 19 42 37 42 57h13c-1 17 1 30 5 43H23C10 100 0 90 0 77V23C0 10 10 0 23 0Z" fill={g("l")} />
    <path d="M58 0C47 19 42 37 42 57h13c-1 17 1 30 5 43" fill="none" stroke="#0d2545" strokeWidth="2" />
    <path d="M26 31v10M73 31v10M21 69c17 15 41 15 58 0" fill="none" stroke="#0d2545" strokeWidth="4.5" strokeLinecap="round" />
  </>}</Art>,
  apps: () => <Art colors={{ bg: ["#f4f5f8", "#c3c7d2"], a: ["#ff8a80", "#f0383f"], b: ["#ffc55c", "#ff8a00"], c: ["#7ee08a", "#1fae4b"], d: ["#6fd0ff", "#0a7cff"], e: ["#c29bff", "#7b45e6"], f: ["#ff9ccb", "#ee3f8c"] }}>{(g) => <>
    {["a", "b", "c", "d", "e", "f", "c", "a", "d"].map((c, i) => <rect key={i} x={16 + (i % 3) * 24} y={16 + Math.floor(i / 3) * 24} width="20" height="20" rx="6" fill={g(c)} />)}
  </>}</Art>,
  lab: () => <Art colors={{ bg: ["#ffffff", "#f1ecef"], a: ["#ffb3b2", "#fb9d9c"], b: ["#fff3c4", "#f7d66b"], c: ["#ffd9c0", "#ffab7a"], d: ["#c7f0d8", "#5fcf95"], e: ["#c9dcff", "#6f9dff"], f: ["#e2cfff", "#a77bf0"] }}>{(g) => <>
    {["a", "b", "c", "d", "e", "f"].map((k, i) => <ellipse key={k} cx="50" cy="31" rx="11.5" ry="19" fill={g(k)} opacity=".88" transform={`rotate(${i * 60} 50 50)`} style={{ mixBlendMode: "multiply" }} />)}
  </>}</Art>,
  trash: () => <Trash full />,
  empty: () => <Trash full={false} />,
  about: () => <Art colors={{ bg: ["#ffc2da", "#f4588f"], s: ["#ffffff", "#ffe1ec"] }}>{(g) => <>
    <circle cx="50" cy="37" r="18" fill={g("s")} /><path d="M18 86c0-40 64-40 64 0-18 9-46 9-64 0Z" fill={g("s")} />
  </>}</Art>,
  cv: () => <Art colors={{ bg: ["#8fd0ff", "#1f6fe5"], b: ["#d59a62", "#8a5228"], t: ["#e5ad74", "#b0713d"], m: ["#fff0b8", "#d9a62e"] }}>{(g) => <>
    <path d="M37 32v-7c0-4 3-7 7-7h12c4 0 7 3 7 7v7h-7v-6H44v6Z" fill={g("t")} />
    <rect x="15" y="30" width="70" height="52" rx="9" fill={g("b")} /><path d="M15 39c0-5 4-9 9-9h52c5 0 9 4 9 9v13c-23 9-47 9-70 0Z" fill={g("t")} />
    <rect x="43" y="51" width="14" height="13" rx="3" fill={g("m")} />
  </>}</Art>,
  contact: () => <Art colors={{ bg: ["#7fe0ff", "#1273f0"], p: ["#ffffff", "#e3ecf8"], f: ["#ffffff", "#cfdcef"] }}>{(g) => <>
    <rect x="13" y="25" width="74" height="51" rx="8" fill={g("p")} />
    <path d="M15 73 43 48c4-3 10-3 14 0l28 25c-2 2-4 3-6 3H21c-2 0-4-1-6-3Z" fill={g("f")} />
    <path d="M14 29 44 54c4 3 8 3 12 0l30-25c-2-3-4-4-7-4H21c-3 0-5 1-7 4Z" fill={g("p")} stroke="#b9c9e2" strokeWidth=".8" />
  </>}</Art>,
  pdf: () => <Art tile={false} colors={{ p: ["#ffffff", "#e9ebf0"], f: ["#f1f2f5", "#c9cdd6"], r: ["#ff6b62", "#e0251b"] }}>{(g) => <>
    <path d="M22 4h40l20 20v68c0 2-2 4-4 4H22c-2 0-4-2-4-4V8c0-2 2-4 4-4Z" fill={g("p")} />
    <path d="M62 4v16c0 2 2 4 4 4h16Z" fill={g("f")} />
    {[34, 42, 50].map((y) => <rect key={y} x="28" y={y} width={y === 50 ? 26 : 44} height="3.5" rx="1.75" fill="#c3c8d2" />)}
    <rect x="24" y="62" width="52" height="22" rx="5" fill={g("r")} />
    <text x="50" y="78.5" textAnchor="middle" fontFamily="-apple-system, BlinkMacSystemFont, sans-serif" fontSize="15" fontWeight="800" fill="#fff">PDF</text>
  </>}</Art>,
  propi: () => <Logo src="propi.png" />,
  boxful: () => <Logo src="boxful.svg" bg={["#ff7a57", "#f4491f"]} pad={17} />,
  vogue: () => <Art colors={{ bg: ["#2b2b2d", "#050505"] }}>{() => <text x="50" y="76" textAnchor="middle" fontFamily="Didot, 'Bodoni 72', 'Times New Roman', serif" fontSize="76" fill="#fff">V</text>}</Art>,
  punch: () => <Art colors={{ bg: ["#ffffff", "#ececee"] }}>{() => <>
    <path d="M30 80V24h24c27 0 27 40 0 40H43v16Zm13-29h10c10 0 10-14 0-14H43Z" fill="#0a0a0a" fillRule="evenodd" />
    <circle cx="68" cy="74" r="7" fill="#0a0a0a" />
  </>}</Art>,
  bloome: () => <Logo src="bloome.svg" bg={["#fffaf9", "#ffe2cf"]} pad={20} />,
  sourceai: () => <Logo src="sourceai.svg" bg={["#232326", "#0a0a0b"]} pad={18} />,
  espino: () => <Logo src="espino.png" bg={["#ffffff", "#e6f4e4"]} pad={11} />,
  carlitos: () => <Logo src="carlitos.svg" bg={["#ffffff", "#e8ebf3"]} pad={9} />,
  logitrack: () => <Logo src="logitrack.svg" />,
  "pollo-campero": () => <Art colors={{ bg: ["#2b2f3a", "#12141a"] }}>{() => <>
    <g stroke="#ff8a5c" strokeWidth="3" strokeLinecap="round" opacity=".85"><path d="M50 50 22 24M50 50 78 24M50 50 50 84" /></g>
    <g fill="#ff6a3d"><circle cx="22" cy="24" r="8" /><circle cx="78" cy="24" r="8" /><circle cx="50" cy="86" r="8" /></g>
    <path d="M36 30h28v38l-4.700-4-4.700 4-4.600-4-4.700 4-4.700-4-4.600 4Z" fill="#fff4e0" />
    <g stroke="#2b2f3a" strokeWidth="3" strokeLinecap="round"><path d="M41 40h18M41 48h18M41 56h11" /></g>
  </>}</Art>,
  cicd: () => <Logo src="cicd.svg" />,
  rumbo: () => <Logo src="rumbo.svg" />,
  vendly: () => <Logo src="vendly.png" />,
  britcham: () => <Art colors={{ bg: ["#2a2170", "#120d38"] }}>{() => <>
    <polygon points="30,0 48,0 28,100 10,100" fill="#b11f2d" />
    <polygon points="52,0 58,0 38,100 32,100" fill="#ffffff" />
    <polygon points="62,0 67,0 47,100 42,100" fill="#b11f2d" />
    <text x="74" y="62" textAnchor="middle" fontFamily="Montserrat, -apple-system, BlinkMacSystemFont, sans-serif" fontSize="34" fontWeight="800" fill="#fff">B</text>
  </>}</Art>,
  tarraula: () => <Art colors={{ bg: ["#4d8190", "#2f5c69"] }}>{() => <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 20H82V80H18Z" strokeWidth="5" />
    <path d="M26 30H56V42H36V58H26Z" strokeWidth="3" />
    <rect x="58" y="52" width="16" height="14" rx="7" strokeWidth="3" />
    <path d="M36 80V68A12 12 0 0 1 48 80" strokeWidth="2.5" />
    <circle cx="70" cy="32" r="5" strokeWidth="2.5" />
  </g>}</Art>,
  planify: () => <Logo src="planify.svg" bg={["#ffffff", "#eceef6"]} pad={0} />,
};

/* logo real de cada app (public/compu/icons). Sin bg, la imagen ya es el ícono completo y solo se redondea */
function Logo({ src, bg, pad = 0 }: { src: string; bg?: [string, string]; pad?: number }) {
  const clip = useId().replace(/[^a-z0-9]/gi, "") + "c", size = 100 - pad * 2;
  const img = <image href={`/compu/icons/${src}`} x={pad} y={pad} width={size} height={size} />;
  if (bg) return <Art colors={{ bg }}>{() => img}</Art>;
  return <svg viewBox="0 0 100 100" aria-hidden><clipPath id={clip}><rect width="100" height="100" rx="23" /></clipPath><g clipPath={`url(#${clip})`}>{img}</g></svg>;
}

/* papelera de malla, sin loseta, como la del dock de macOS */
function Trash({ full }: { full: boolean }) {
  return <Art tile={false} colors={{ b: ["#c9ced8", "#f7f8fb", true], r: ["#ffffff", "#aeb4c0"], p: ["#ffffff", "#d5d9e2"] }}>{(g) => <>
    <path d="M14 15h72l-8 74c-1 12-55 12-56 0Z" fill={g("b")} fillOpacity=".92" />
    {full && <path d="M22 18 33 3l13 9L61 2l7 11 12-3-6 20-19-5-16 8Z" fill={g("p")} stroke="#b4bac6" strokeWidth=".8" />}
    <g stroke="#7f8797" strokeOpacity=".5" strokeWidth="1.3" fill="none">
      {[24, 34, 44, 56, 66, 76].map((x) => <path key={x} d={`M${x} 22 ${50 + (x - 50) * 0.8} 94`} />)}
      {[36, 50, 64, 78].map((y) => <path key={y} d={`M${15 + (y - 15) * 0.1} ${y}q35 8 ${70 - (y - 15) * 0.2} 0`} />)}
    </g>
    <ellipse cx="50" cy="15" rx="37" ry="7" fill="none" stroke={g("r")} strokeWidth="5" />
  </>}</Art>;
}

export const Icon = ({ id }: { id: string }) => <>{icons[id]()}</>;
