"use client";
/* Apps como el Launchpad de macOS: fondo desenfocado, buscador arriba, íconos grandes y puntos de página */
import { useEffect, useRef, useState } from "react";
import { useLang } from "../Providers";
import "./launchpad.css";

const PER_PAGE = 21;

export default function Launchpad({ items, close }: { items: { name: string; node: React.ReactNode }[]; close: () => void }) {
  const { lang } = useLang();
  const [q, setQ] = useState(""), [page, setPage] = useState(0);
  const input = useRef<HTMLInputElement>(null), done = useRef(close);
  done.current = close;
  const list = items.filter((x) => !q || x.name.toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE)), p = Math.min(page, pages - 1);

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") done.current(); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  return (
    <div className="lp" onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("lpGrid")) close(); }}>
      <label className="lpSearch">
        <svg viewBox="0 0 20 20" aria-hidden><path d="M8.500 3a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11zM12.500 12.500 17 17" /></svg>
        <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder={lang === "es" ? "Buscar" : "Search"} aria-label={lang === "es" ? "Buscar apps" : "Search apps"} />
      </label>
      <div className="lpGrid" key={p}>{list.slice(p * PER_PAGE, (p + 1) * PER_PAGE).map((x) => x.node)}</div>
      {list.length === 0 && <p className="lpEmpty">{lang === "es" ? "Sin resultados" : "No results"}</p>}
      {pages > 1 && <div className="lpDots">{Array.from({ length: pages }, (_, i) => <button key={i} className={i === p ? "on" : ""} onClick={() => setPage(i)} aria-label={`${lang === "es" ? "Página" : "Page"} ${i + 1}`} />)}</div>}
    </div>
  );
}
