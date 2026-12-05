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
  propi: () => <Art colors={{ bg: ["#ff93ae", "#ee2f62"], w: ["#ffffff", "#ffe3ea"], r: ["#7c2142", "#4e0f28"], d: ["#ffc15e", "#f08a1d"] }}>{(g) => <>
    <rect x="64" y="22" width="9" height="20" rx="2" fill={g("r")} />
    <path d="M23 48h54v31c0 3-2 5-5 5H28c-3 0-5-2-5-5Z" fill={g("w")} />
    <path d="M12 49 46 19c2-2 6-2 8 0l34 30c3 3 1 8-3 8-2 0-3-1-4-2L50 28 19 55c-1 1-2 2-4 2-4 0-6-5-3-8Z" fill={g("r")} />
    <path d="M41 84V63c0-12 18-12 18 0v21Z" fill={g("d")} /><circle cx="54" cy="71" r="2" fill="#7c2142" />
  </>}</Art>,
  vogue: () => <Art colors={{ bg: ["#4a4350", "#121014"], m: ["#fff1c9", "#c8973f", true], h: ["#ff8fb4", "#d81e5b"] }}>{(g) => <>
    <path d="M50 42v-6c10-2 11-18 0-18-6 0-9 4-9 8" fill="none" stroke={g("m")} strokeWidth="5" strokeLinecap="round" />
    <path d="M50 39 85 65c6 5 3 13-5 13H20c-8 0-11-8-5-13Zm0 11L25 69h50Z" fill={g("m")} fillRule="evenodd" />
    <path d="M60 68h12l5 18c-6 4-16 4-22 0Z" fill={g("h")} />
  </>}</Art>,
  punch: () => <Art colors={{ bg: ["#ffd27a", "#ff8310"], b: ["#ffffff", "#ffe9cf"], s: ["#f3d3ac", "#fff0dd"] }}>{(g) => <>
    <path d="M36 39V29c0-19 28-19 28 0v10" fill="none" stroke="#8c3f06" strokeWidth="5" strokeLinecap="round" />
    <path d="M24 36h52l6 43c1 4-2 7-6 7H24c-4 0-7-3-6-7Z" fill={g("b")} /><path d="M65 36h11l6 43c1 4-2 7-6 7h-6Z" fill={g("s")} />
    <path d="M47 71c-18-11-9-26 0-16 9-10 18 5 0 16Z" fill="#ff7a1a" />
  </>}</Art>,
  bloome: () => <Art colors={{ bg: ["#fffaf9", "#ffe2cf"], p: ["#ffb3b0", "#f98583"] }}>{(g) => <>
    <path d="M32 18h18v16c0 8-6 14-14 14h-4Z M32 52h22c10 0 18 8 18 18v12H46c-8 0-14-6-14-14Z" fill={g("p")} />
  </>}</Art>,
  sourceai: () => <Art colors={{ bg: ["#2a3212", "#0d1008"], w: ["#f2ff9a", "#d4f02a"] }}>{(g) => <>
    <path d="M18 30c0-6 4-10 10-10h44c6 0 10 4 10 10v28c0 6-4 10-10 10H48L30 82V68h-2c-6 0-10-4-10-10Z" fill={g("w")} />
    <path d="M50 28c2 11 5 14 16 16-11 2-14 5-16 16-2-11-5-14-16-16 11-2 14-5 16-16Z" fill="#161b0b" />
  </>}</Art>,
  espino: () => <Art colors={{ bg: ["#d4f4ff", "#7fcdee"], g: ["#9be15d", "#3da23a"], d: ["#4fbf55", "#17703a"], t: ["#b98255", "#6f4426"], h: ["#7ccf5a", "#2f8a3c"] }}>{(g) => <>
    <path d="M0 75c28-14 66-10 100 3v-1c0 13-10 23-23 23H23C10 100 0 90 0 77Z" fill={g("h")} />
    <path d="M45 52h10l3 32H42Z" fill={g("t")} />
    <g fill={g("d")}><circle cx="34" cy="45" r="18" /><circle cx="66" cy="45" r="18" /></g>
    <g fill={g("g")}><circle cx="50" cy="31" r="20" /><circle cx="41" cy="48" r="14" /><circle cx="60" cy="49" r="13" /></g>
  </>}</Art>,
};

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
