"use client";
import { useState } from "react";
import { useLang } from "./Providers";
import Media from "./Media";
import DropImage from "./DropImage";
import { ui, type Lang } from "@/lib/content";
import type { Shot } from "@/lib/shots";

export const shotLabel = (i: number, lang: Lang) => (i === 0 ? ui.cover[lang] : `${ui.screen[lang]} ${i}`);

/* Captura grande y miniaturas; la gota nace sobre la miniatura elegida */
export default function Viewer({ name, shots }: { name: string; shots: Shot[] }) {
  const { lang } = useLang();
  const [open, setOpen] = useState(0);
  const shot = shots[open];
  const drops = !!shot.src && !shot.video;
  return (
    <div className="panel viewer">
      <div className="stageShot"><DropImage key={drops ? "drop" : shot.id} shot={shot} alt={`${name}, ${shotLabel(open, lang)}`} origin={(open + 0.5) / shots.length} /></div>
      <div className="thumbs">
        {shots.map((s, i) => (
          <button key={s.id} className={open === i ? "on" : ""} onClick={() => setOpen(i)} aria-pressed={open === i} aria-label={`${name}: ${shotLabel(i, lang)}`}>
            <span className="mini"><Media shot={s} alt="" /></span>
            <span>{shotLabel(i, lang)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
