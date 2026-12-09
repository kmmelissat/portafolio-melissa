"use client";
import { useEffect } from "react";
import { track } from "@/lib/track";

// el ID de Umami es público (va en el HTML); la variable de entorno permite cambiarlo sin tocar código
const ID = process.env.NEXT_PUBLIC_UMAMI_ID || "0f638ca2-891c-46a9-8d01-73718d358f8b";

/* Carga Umami y registra clics en enlaces que salen de la página (CV, correo, LinkedIn, GitHub, sitios de proyectos).
   Dentro del iPhone del cuarto la misma web corre en un iframe: ahí no se carga, para no contar visitas dobles. */
export default function Umami() {
  useEffect(() => {
    if (!ID || window.self !== window.top || process.env.NODE_ENV !== "production" || /^(localhost|127\.|192\.168\.)/.test(location.hostname)) return; // sin contar pruebas locales
    const s = document.createElement("script");
    s.src = "https://cloud.umami.is/script.js"; s.defer = true; s.dataset.websiteId = ID;
    document.head.appendChild(s);
    const click = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (a.dataset.proyecto) track("proyecto", { slug: a.dataset.proyecto, origen: "simple" });
      if (url.protocol === "mailto:") return track("salida", { tipo: "correo" });
      if (url.pathname.endsWith(".pdf")) return track("cv", { accion: a.download !== undefined && a.hasAttribute("download") ? "descargar" : "ver" });
      if (url.origin !== location.origin) track("salida", { tipo: "enlace", url: url.hostname + url.pathname });
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  return null;
}
