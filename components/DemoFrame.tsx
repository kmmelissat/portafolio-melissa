"use client";
import { useRef, useState } from "react";
import { useLang } from "./Providers";
import { piaUi } from "@/lib/content";

/* El demo vive en un iframe: sus estilos no tocan el portafolio y solo se descarga al pedirlo */
export default function DemoFrame({ src, file, title }: { src: string | null; file: string; title: string }) {
  const { lang } = useLang();
  const [load, setLoad] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  if (!src) return <div className="panel big"><span className="empty"><code>{file}</code></span></div>;
  const full = () => { setLoad(true); box.current?.requestFullscreen?.().catch(() => {}); };
  return (
    <>
      <div className="panel browser" ref={box}>
        <div className="bar"><span>{title}</span><button className="pill" onClick={full}>{piaUi.fullscreen[lang]}</button></div>
        <div className="screen">
          {load ? <iframe src={src} title={title} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals" allow="fullscreen" />
            : <button className="pill" onClick={() => setLoad(true)}>{piaUi.tryDemo[lang]}</button>}
        </div>
      </div>
      <a className="pill newTab" href={src} target="_blank" rel="noreferrer">{piaUi.openTab[lang]} <span aria-hidden>↗</span></a>
    </>
  );
}
