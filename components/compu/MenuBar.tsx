"use client";
import { useEffect, useState } from "react";
import { useLang } from "../Providers";

export type Item = { label: string; run?: () => void; keys?: string } | "-";
export type Menu = { id: string; title: string; items: Item[] };

// mi marca (m con estrella) en lugar de la manzana
const Mark = () => <svg viewBox="0 0 536 234" width="34" height="15" fill="none" aria-hidden><path d="M19.0088 121.127C46.5197 121.127 69.4455 18.4194 99.7075 18.4194C130.887 18.4194 149.227 64.271 147.393 123.878C145.559 178.9 122.633 215.581 97.8734 215.581C72.1966 215.581 68.5284 174.315 85.035 133.048C110.712 68.8561 156.563 18.4194 191.411 18.4194C225.341 18.4194 218.921 142.219 237.262 142.219C252.852 142.219 244.598 18.4194 276.694 18.4194C326.214 18.4194 307.873 146.804 362.895 146.804H394.991" strokeWidth="36.6812" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor"/><path d="M496 100.8L504.3 135.3L533.3 145.5L510.3 164.4L511.2 201.5L483.2 173.3L451.8 186L462 155.5L441.1 127.6L477 131.5L496 100.8Z" fill="currentColor" strokeWidth="3.6" strokeLinejoin="round" stroke="currentColor"/></svg>;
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
            <button className={i === 0 ? "apple" : ""} aria-label={i === 0 ? "Melissa" : undefined} aria-expanded={open === m.id} onClick={() => setOpen(open === m.id ? null : m.id)} onPointerEnter={() => { if (open) setOpen(m.id); }}>{i === 0 ? <Mark /> : m.title}</button>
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
