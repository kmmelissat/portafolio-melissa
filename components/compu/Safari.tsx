"use client";
/* La ventana de los proyectos, como Safari en macOS: barra unificada, dirección, pestañas y barra lateral */
import { useState } from "react";
import { Icon } from "./icons";
import { useLang } from "../Providers";
import "./safari.css";

export type Tab = { id: string; name: string; url: string; site?: string };

const paths = {
  side: "M3 4.5h14v11H3zM8 4.5v11M4.8 7h1.4M4.8 9h1.4",
  back: "M12.5 4 6.5 10l6 6",
  next: "M7.5 4l6 6-6 6",
  shield: "M10 2.8 16 5v4.6c0 3.6-2.4 6.2-6 7.6-3.6-1.4-6-4-6-7.6V5Z",
  lock: "M6 9h8v7H6zM7.5 9V7a2.5 2.5 0 0 1 5 0v2",
  reload: "M15.5 10a5.5 5.5 0 1 1-1.8-4.1M14 2.5v3.8h-3.8",
  share: "M10 12.5V3M6.8 5.8 10 2.7l3.2 3.1M6.5 8.5H5v8.5h10V8.5h-1.5",
  plus: "M10 4v12M4 10h12",
  tabs: "M7 7h10v10H7zM13 7V3H3v10h4",
  x: "M6 6l8 8M14 6l-8 8",
  check: "M4.5 10.5 8.5 14.5 15.5 6",
};
const G = ({ d }: { d: keyof typeof paths }) => <svg viewBox="0 0 20 20" aria-hidden><path d={paths[d]} /></svg>;

type Props = {
  tab: Tab; tabs: Tab[]; favorites: Tab[]; lights: React.ReactNode; children: React.ReactNode;
  go: (id: string) => void; closeTab: (id: string) => void; newTab: () => void; back?: () => void; forward?: () => void;
};

export default function Safari({ tab, tabs, favorites, lights, children, go, closeTab, newTab, back, forward }: Props) {
  const { lang } = useLang();
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const [side, setSide] = useState(false), [loads, setLoads] = useState(0), [copied, setCopied] = useState(false);
  const host = tab.site ? new URL(tab.site).host.replace(/^www\./, "") : tab.name;
  const share = () => { navigator.clipboard?.writeText(tab.site!).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }, () => {}); };

  return (
    <>
      <header className="sfBar">
        {lights}
        <button className="sfBtn sfWide" onClick={() => setSide(!side)} aria-pressed={side} aria-label={t("Barra lateral", "Sidebar")}><G d="side" /></button>
        <button className="sfBtn" onClick={back} disabled={!back} aria-label={t("Atrás", "Back")}><G d="back" /></button>
        <button className="sfBtn" onClick={forward} disabled={!forward} aria-label={t("Adelante", "Forward")}><G d="next" /></button>
        <span className="sfBtn sfWide sfShield" aria-hidden><G d="shield" /></span>
        <div className="sfAddress">
          {tab.site && <span className="sfLock"><G d="lock" /></span>}
          {tab.site ? <a href={tab.site} target="_blank" rel="noreferrer" title={t("Abrir sitio real", "Open live site")}>{host}</a> : <span>{host}</span>}
          <button onClick={() => setLoads(loads + 1)} aria-label={t("Recargar", "Reload")}><G d="reload" /></button>
          <i key={loads} aria-hidden />
        </div>
        {tab.site && <button className="sfBtn" onClick={share} aria-label={t("Copiar enlace", "Copy link")}><G d={copied ? "check" : "share"} /></button>}
        {tab.site && <a className="sfBtn" href={tab.site} target="_blank" rel="noreferrer" aria-label={t("Abrir sitio real", "Open live site")}>↗</a>}
        <button className="sfBtn sfWide" onClick={newTab} aria-label={t("Nueva pestaña", "New tab")}><G d="plus" /></button>
        <button className="sfBtn sfWide" onClick={() => setSide(!side)} aria-label={t("Ver todas", "Show all")}><G d="tabs" /></button>
        <span className="sr" role="status">{copied ? t("Enlace copiado", "Link copied") : ""}</span>
      </header>
      {tabs.length > 1 && (
        <div className="sfTabs">
          {tabs.map((x) => (
            <div key={x.id} className={`sfTab ${x.id === tab.id ? "on" : ""}`}>
              <button className="sfClose" onClick={() => closeTab(x.id)} aria-label={`${t("Cerrar pestaña", "Close tab")} ${x.name}`}><G d="x" /></button>
              <button className="sfName" onClick={() => go(x.id)} aria-current={x.id === tab.id ? "page" : undefined}><i aria-hidden><Icon id={x.id} /></i><span>{x.name}</span></button>
            </div>
          ))}
        </div>
      )}
      <div className="sfBody">
        {side && (
          <aside className="sfSide">
            <strong>{t("Favoritos", "Favorites")}</strong>
            {favorites.map((x) => <button key={x.id} className={x.id === tab.id ? "on" : ""} onClick={() => go(x.id)}><i aria-hidden><Icon id={x.id} /></i>{x.name}</button>)}
          </aside>
        )}
        <div className="sfPage" key={loads}>{children}</div>
      </div>
    </>
  );
}
