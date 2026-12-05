"use client";
/* Bloque destacado para el momento interactivo de cada proyecto */
export default function Highlight({ title, text, note, children }: { title: string; text: string; note: string; children: React.ReactNode }) {
  return (
    <section className="highlight">
      <div><h2 className="sTitle">{title}</h2><p>{text}</p><small>{note}</small></div>
      <div className="highlightBody">{children}</div>
    </section>
  );
}
