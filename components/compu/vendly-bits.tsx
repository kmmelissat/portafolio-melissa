/* Vendly: piezas pequeñas que se repiten (teléfono, sol y luna kawaii, resaltador de código) */
import Img from "@/components/Img";
export const S = "/shots/vendly/";

export function Device({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`vyDev ${className}`}>
      <i className="vyBtn a" /><i className="vyBtn b" /><i className="vyBtn c" /><i className="vyBtn d" />
      <div className="vyScreen">{children}<span className="vyIsland" aria-hidden /></div>
    </div>
  );
}

export const Shot = ({ src, bg = "#fff", alt = "" }: { src: string; bg?: string; alt?: string }) => (
  <div className="vyShot" style={{ "--bg": bg } as React.CSSProperties} aria-hidden={!alt}><Img src={`${S}${src}.jpg`} alt={alt} /></div>
);

export const words = (text: string) => text.split(" ").map((w, i) => <span className="vyW" key={i} aria-hidden><i>{w}</i>&nbsp;</span>);

/* sol con cara: los rayos giran solos */
export function Sun() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden>
      <g className="rays">{Array.from({ length: 12 }, (_, i) => <rect key={i} x="57" y="4" width="6" height="16" rx="3" transform={`rotate(${i * 30} 60 60)`} />)}</g>
      <circle cx="60" cy="60" r="31" fill="#FFD35C" />
      <circle cx="50" cy="58" r="3.2" fill="#5A3A12" /><circle cx="70" cy="58" r="3.2" fill="#5A3A12" />
      <ellipse cx="43" cy="67" rx="5.5" ry="3.2" fill="#FF9AA8" opacity=".85" /><ellipse cx="77" cy="67" rx="5.5" ry="3.2" fill="#FF9AA8" opacity=".85" />
      <path d="M54 68q6 6 12 0" fill="none" stroke="#5A3A12" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/* luna dormida */
export function Moon() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden>
      <circle cx="60" cy="60" r="34" fill="#FFF3C4" />
      <circle cx="78" cy="44" r="6" fill="#F2DE96" /><circle cx="44" cy="80" r="4.5" fill="#F2DE96" /><circle cx="82" cy="76" r="3.5" fill="#F2DE96" />
      <path d="M46 58q4 4 8 0M66 58q4 4 8 0" fill="none" stroke="#5A4A1E" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="42" cy="67" rx="5" ry="3" fill="#FF9AA8" opacity=".8" /><ellipse cx="78" cy="67" rx="5" ry="3" fill="#FF9AA8" opacity=".8" />
      <path d="M56 69q4 3 8 0" fill="none" stroke="#5A4A1E" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/* resaltado mínimo de Dart: comentarios, textos, palabras clave, tipos y llamadas */
const re = /(\/\/.*)|('[^']*')|\b(class|extends|final|required|super|async|await|try|catch|static|void|if|const|return)\b|\b([A-Z]\w*)\b|\b([a-z_]\w*)(?=\()/g;
export function hl(line: string) {
  const out: React.ReactNode[] = []; let last = 0, m: RegExpExecArray | null;
  re.lastIndex = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    out.push(<i key={m.index} className={m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "t" : "f"}>{m[0]}</i>);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

/* estrellas fijas (sin azar) para que no cambien entre renders */
export const stars = Array.from({ length: 28 }, (_, i) => ({ x: (i * 37 + 11) % 100, y: (i * 53 + 7) % 62, d: (i * 7) % 5, s: 2 + (i % 3) }));
