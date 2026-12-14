"use client";
/* Finder como CV navegable: barra lateral de macOS, vista de lista con columnas y carpetas que se despliegan */
import { useState } from "react";
import { useLang } from "../Providers";
import { projects, path } from "@/lib/content";
import { Icon } from "./icons";
import "./finder.css";

type Place = "recent" | "projects" | "experience" | "docs";
type Row = { id: string; name: string; icon: React.ReactNode; col: [string, string, string]; tag?: string; open?: () => void; children?: Row[] };

const paths = {
  recent: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 6v4l2.600 1.600",
  projects: "M2.500 5.500V15a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V7.500a1 1 0 0 0-1-1H9.500L8 4.500H3.500a1 1 0 0 0-1 1z",
  experience: "M3 7h14v9H3zM7.500 7V4.500h5V7M3 11h14",
  docs: "M5.500 2.500h6L15 6v11.500H5.500zM11.500 2.500V6H15M8 10h4.500M8 13h4.500",
  disk: "M2.500 12.500h15v3h-15zM4 12.500 5.500 5h9l1.500 7.500M14.500 14h.01",
  back: "M12.500 4 6.500 10l6 6",
  fwd: "M7.500 4l6 6-6 6",
  list: "M3 5h14M3 10h14M3 15h14",
  grid: "M3 3h5.500v5.500H3zM11.500 3H17v5.500h-5.500zM3 11.500h5.500V17H3zM11.500 11.500H17V17h-5.500z",
  search: "M8.500 3a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11zM12.500 12.500 17 17",
};
const G = ({ d }: { d: keyof typeof paths }) => <svg viewBox="0 0 20 20" aria-hidden><path d={paths[d]} /></svg>;
const Folder = () => <svg className="fFolder" viewBox="0 0 20 16" aria-hidden><path d="M1 2.500A1.500 1.500 0 0 1 2.500 1h4.300l1.700 1.800h9A1.500 1.500 0 0 1 19 4.300V13.500A1.500 1.500 0 0 1 17.500 15h-15A1.500 1.500 0 0 1 1 13.500z" /><path className="front" d="M1 5.200h18v8.300A1.500 1.500 0 0 1 17.500 15h-15A1.500 1.500 0 0 1 1 13.500z" /></svg>;

export default function Finder({ lights, go, pdf, featured, start = "recent" }: { start?: Place; lights: React.ReactNode; go: (id: string) => void; pdf: string; featured: string[] }) {
  const { lang } = useLang();
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const [place, setPlace] = useState<Place>(start);
  const [hist, setHist] = useState<{ list: Place[]; i: number }>({ list: [start], i: 0 });
  const [sel, setSel] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [q, setQ] = useState("");

  const move = (p: Place) => { setPlace(p); setSel(null); setQ(""); setHist((h) => ({ list: [...h.list.slice(0, h.i + 1), p], i: h.i + 1 })); };
  const step = (k: number) => { const i = hist.i + k, p = hist.list[i]; if (!p) return; setHist({ ...hist, i }); setPlace(p); setSel(null); };

  const projectRow = (slug: string): Row => {
    const p = projects.find((x) => x.slug === slug)!;
    return { id: p.slug, name: p.name, icon: <i className="fApp"><Icon id={p.slug} /></i>, col: [p.role[lang], p.period[lang], p.stack.slice(0, 3).join(", ")], tag: featured.includes(p.slug) ? "red" : undefined, open: () => go(p.slug) };
  };
  const pdfRow: Row = { id: "pdf", name: t("Melissa Solorzano - CV.pdf", "Melissa Solorzano - Resume.pdf"), icon: <i className="fApp"><Icon id="pdf" /></i>, col: [t("Documento PDF", "PDF document"), "2026", "—"], open: () => window.open(pdf, "_blank", "noopener") };

  const sets: Record<Place, { title: string; rows: Row[] }> = {
    recent: { title: t("Recientes", "Recents"), rows: [...featured.map(projectRow), pdfRow] },
    projects: { title: t("Proyectos", "Projects"), rows: projects.map((p) => projectRow(p.slug)) },
    experience: {
      title: t("Experiencia", "Experience"),
      rows: path.map((e) => ({
        id: `xp-${e.id}`, name: e.what, icon: <Folder />, col: [e.role[lang], e.when[lang], e.stack.slice(0, 3).join(", ") || "—"],
        tag: featured.includes(e.id) ? "red" : undefined,
        open: () => go(e.project ?? "cv"),
        children: [
          ...e.stats.map((s, k) => ({ id: `xp-${e.id}-s${k}`, name: `${s.value[lang]} · ${s.label[lang]}`, icon: <i className="fDoc" />, col: [t("Resultado", "Result"), "", ""] as [string, string, string] })),
          ...e.did.map((d, k) => ({ id: `xp-${e.id}-d${k}`, name: d[lang], icon: <i className="fDoc" />, col: [t("Logro", "Work"), "", ""] as [string, string, string] })),
        ],
      })),
    },
    docs: { title: t("Documentos", "Documents"), rows: [pdfRow] },
  };
  const current = sets[place];
  const match = (r: Row) => !q || (r.name + " " + r.col.join(" ")).toLowerCase().includes(q.toLowerCase());
  const rows = current.rows.filter(match);
  const flat = rows.flatMap((r) => [r, ...(expanded.includes(r.id) ? r.children ?? [] : [])]);
  const count = rows.length;

  const toggle = (id: string) => setExpanded((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  const key = (e: React.KeyboardEvent) => {
    const i = flat.findIndex((r) => r.id === sel);
    if (e.key === "ArrowDown") { e.preventDefault(); setSel(flat[Math.min(flat.length - 1, i + 1)]?.id ?? null); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setSel(flat[Math.max(0, i - 1)]?.id ?? null); }
    else if (e.key === "Enter") flat[i]?.open?.();
    else if (e.key === "ArrowRight" && flat[i]?.children && !expanded.includes(flat[i].id)) toggle(flat[i].id);
    else if (e.key === "ArrowLeft" && flat[i] && expanded.includes(flat[i].id)) toggle(flat[i].id);
  };

  const side: { id: Place; label: string }[] = [
    { id: "recent", label: t("Recientes", "Recents") },
    { id: "projects", label: t("Proyectos", "Projects") },
    { id: "experience", label: t("Experiencia", "Experience") },
    { id: "docs", label: t("Documentos", "Documents") },
  ];

  return (
    <div className="fnd">
      <aside className="fSide">
        <div className="fLights">{lights}</div>
        <p>{t("Favoritos", "Favorites")}</p>
        {side.map((s) => <button key={s.id} className={place === s.id ? "on" : ""} onClick={() => move(s.id)}><G d={s.id} />{s.label}</button>)}
        <p>{t("Ubicaciones", "Locations")}</p>
        <button onClick={() => move("projects")}><G d="disk" />{t("MacBook de Melissa", "Melissa's MacBook")}</button>
        <p>{t("Etiquetas", "Tags")}</p>
        <button onClick={() => move("recent")}><i className="fTag red" />{t("Destacado", "Featured")}</button>
      </aside>
      <div className="fMain">
        <header className="fBar">
          <div className="fLights fMini">{lights}</div>
          <button onClick={() => step(-1)} disabled={hist.i === 0} aria-label={t("Atrás", "Back")}><G d="back" /></button>
          <button onClick={() => step(1)} disabled={hist.i >= hist.list.length - 1} aria-label={t("Adelante", "Forward")}><G d="fwd" /></button>
          <h2>{current.title}</h2>
          <span className="fView" aria-hidden><i><G d="grid" /></i><i className="on"><G d="list" /></i></span>
          <label className="fSearch"><G d="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Buscar", "Search")} aria-label={t("Buscar", "Search")} /></label>
        </header>
        <div className="fList" role="tree" tabIndex={0} onKeyDown={key} aria-label={current.title} onClick={(e) => { if (e.target === e.currentTarget) setSel(null); }}>
          <div className="fHead" aria-hidden><span>{t("Nombre", "Name")}</span><span>{t("Rol", "Role")}</span><span>{t("Fecha", "Date")}</span><span>{t("Tipo", "Kind")}</span></div>
          {flat.map((r) => {
            const child = !rows.includes(r), isOpen = expanded.includes(r.id);
            return (
              <div key={r.id} role="treeitem" aria-selected={sel === r.id} aria-expanded={r.children ? isOpen : undefined}
                className={`fRow ${child ? "child" : ""} ${sel === r.id ? "sel" : ""}`}
                onClick={(e) => { setSel(r.id); if ((e.nativeEvent as PointerEvent).pointerType === "touch") r.open?.(); }} onDoubleClick={() => r.open?.()}>
                <span className="fName">
                  {r.children ? <button className={`fTri ${isOpen ? "open" : ""}`} onClick={(e) => { e.stopPropagation(); toggle(r.id); }} aria-label={isOpen ? t("Contraer", "Collapse") : t("Expandir", "Expand")} /> : <i className="fTri none" />}
                  {r.icon}<b>{r.name}</b>{r.tag && <i className={`fTag ${r.tag}`} aria-label={t("Destacado", "Featured")} />}
                </span>
                <span>{r.col[0]}</span><span>{r.col[1]}</span><span>{r.col[2]}</span>
              </div>
            );
          })}
          {flat.length === 0 && <p className="fEmpty">{t("Sin resultados", "No results")}</p>}
        </div>
        <footer className="fPath">
          <span>{t("MacBook de Melissa", "Melissa's MacBook")} › melissa › {current.title}</span>
          <span>{count} {count === 1 ? t("ítem", "item") : t("ítems", "items")} · {t("doble clic para abrir", "double-click to open")}</span>
        </footer>
      </div>
    </div>
  );
}
