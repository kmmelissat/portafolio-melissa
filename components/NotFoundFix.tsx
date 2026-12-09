"use client";
import { useEffect } from "react";

/* 404 global: se genera una vez sin saber la URL. Después de que React carga, pone el idioma (/en → inglés) y la ruta buscada */
export default function NotFoundFix() {
  useEffect(() => {
    const p = location.pathname;
    document.documentElement.lang = /^\/en(\/|$)/.test(p) ? "en" : "es";
    const el = document.getElementById("nfPath");
    if (el) try { el.textContent = decodeURI(p); } catch { el.textContent = p; }
  }, []);
  return null;
}
