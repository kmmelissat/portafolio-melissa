"use client";
import { useEffect, useRef } from "react";
import { useLang } from "./Providers";
import { home } from "@/lib/content";
import type { Shot } from "@/lib/shots";

/* Muestra la captura o, si falta, un espacio vacío con el archivo esperado */
export default function Media({ shot, alt }: { shot: Shot; alt: string }) {
  const { lang } = useLang();
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v); return () => io.disconnect();
  }, [shot.src]);
  if (!shot.src) return <span className="empty"><code>{shot.file}</code>{shot.locked && <small>{home.permission[lang]}</small>}</span>;
  return shot.video ? <video ref={video} className="media" src={shot.src} muted loop playsInline preload="metadata" aria-label={alt} /> : <img className="media" src={shot.src} alt={alt} loading="lazy" />;
}
