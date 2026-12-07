"use client";
import { useEffect, useState } from "react";
import { useLang } from "../Providers";

export type Item = { label: string; run?: () => void; keys?: string } | "-";
export type Menu = { id: string; title: string; items: Item[] };

const Apple = () => <svg viewBox="0 0 814 1000" width="13" height="16" fill="currentColor" aria-hidden><path d="M788 341c-6 4-108 62-108 190 0 148 130 200 134 202-1 3-21 72-69 142-43 62-88 123-156 123s-86-40-165-40c-77 0-104 41-167 41s-106-57-156-127C43 790 0 665 0 547c0-190 124-291 246-291 65 0 119 43 160 43 39 0 99-45 173-45 28 0 129 3 196 99zM554 160c31-37 53-88 53-139 0-7-1-14-2-20-50 2-110 34-146 76-28 32-55 83-55 135 0 8 1 16 2 18 3 1 8 1 13 1 45 0 102-30 135-71z" /></svg>;
const Battery = () => <svg viewBox="0 0 28 13" width="27" height="13" aria-hidden><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" strokeOpacity=".5" /><rect x="2" y="2" width="17" height="9" rx="2" fill="currentColor" /><path d="M25.5 4.5c2.5 .8 2.5 3.200 0 4Z" fill="currentColor" fillOpacity=".5" /></svg>;
/* barras de señal: solo en el celular, como la barra de estado de iOS */
const Signal = () => <svg viewBox="0 0 18 12" width="18" height="12" fill="currentColor" aria-hidden><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>;
const Wifi = () => <svg viewBox="0 0 18 13" width="17" height="13" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden><path d="M1.500 4.500a11 11 0 0 1 15 0M4.500 7.700a6.500 6.500 0 0 1 9 0" /><path d="M9 11.300h.01" strokeWidth="3" /></svg>;
const Search = () => <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden><circle cx="6.500" cy="6.500" r="4.800" /><path d="m10.200 10.200 4.300 4.300" /></svg>;
const Control = () => <svg viewBox="0 0 16 14" width="15" height="14" fill="none" stroke="currentColor" strokeWidth="1.300" aria-hidden><rect x=".7" y=".7" width="14.600" height="5.200" rx="2.600" /><rect x=".7" y="8.100" width="14.600" height="5.200" rx="2.600" /><circle cx="4" cy="3.300" r="1.300" fill="currentColor" /><circle cx="12" cy="10.700" r="1.300" fill="currentColor" /></svg>;

export default function MenuBar({ app, menus, search }: { app: string; menus: Menu[]; search: () => void }) {
  const { lang, toggle } = useLang();
  const [open, setOpen] = useState<string | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick(); const a = setInterval(tick, 5000);
    return () => clearInterval(a);
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    const away = (e: PointerEvent) => { if (!(e.target as Element).closest(".menu")) setOpen(null); };
    addEventListener("keydown", key); addEventListener("pointerdown", away);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", away); };
  }, [open]);

  const locale = lang === "es" ? "es" : "en-US";
  const date = now?.toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" }).replace(/[.,]/g, "");
  const time = now?.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });

  return (
    <div className="menubar">
      <div>
        {menus.map((m, i) => (
          <div key={m.id} className={`menu m-${m.id}`}>
            <button className={i === 0 ? "apple" : ""} aria-label={i === 0 ? "Apple" : undefined} aria-expanded={open === m.id} onClick={() => setOpen(open === m.id ? null : m.id)} onPointerEnter={() => { if (open) setOpen(m.id); }}>{i === 0 ? <Apple /> : m.title}</button>
            {open === m.id && <ul>{m.items.map((it, k) => it === "-" ? <li key={k} role="separator" /> : <li key={k}><button disabled={!it.run} onClick={() => { setOpen(null); it.run?.(); }}><span>{it.label}</span>{it.keys && <kbd>{it.keys}</kbd>}</button></li>)}</ul>}
            {i === 0 && <strong>{app}</strong>}
          </div>
        ))}
      </div>
      <div className="status">
        <span className="extra"><Battery /></span>
        <span className="cell"><Signal /></span>
        <span><Wifi /></span>
        <button onClick={search} aria-label={lang === "es" ? "Buscar apps" : "Search apps"}><Search /></button>
        <span className="extra"><Control /></span>
        <button className="lang" onClick={toggle} aria-label={lang === "es" ? "Cambiar idioma" : "Change language"}>{lang.toUpperCase()}</button>
        <time><span className="extra">{date}</span> {time}</time>
      </div>
    </div>
  );
}
