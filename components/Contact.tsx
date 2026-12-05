"use client";
import { useState } from "react";
import { useLang } from "./Providers";
import { ui, links } from "@/lib/content";

export default function Contact() {
  const { lang } = useLang();
  const [done, setDone] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(links.email); setDone(true); } catch {} };
  const out = (label: string, href: string) => (
    <li><span>{label}</span>{href ? <a className="pill" href={href} target="_blank" rel="noreferrer" aria-label={label}><span aria-hidden>↗</span></a> : <span className="muted">{ui.soon[lang]}</span>}</li>
  );
  return (
    <main className="page contact">
      <div><h1>{ui.contactTitle[lang]}</h1><p className="muted">{ui.contactText[lang]}</p></div>
      <ul className="panel">
        <li><span><small>{ui.email[lang]}</small>{links.email || <span className="muted">{ui.soon[lang]}</span>}</span>{links.email && <button className="pill" onClick={copy} aria-live="polite">{done ? ui.copied[lang] : ui.copy[lang]}</button>}</li>
        {out("GitHub", links.github)}
        {out("LinkedIn", links.linkedin)}
      </ul>
    </main>
  );
}
