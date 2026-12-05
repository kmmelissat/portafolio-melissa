"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";
import type { Lang } from "@/lib/content";
import Dock from "./Dock";
import Glass from "./Glass";
import Footer from "./Footer";
import { gsap, ScrollTrigger } from "@/lib/fx/scroll";

const LangContext = createContext<{ lang: Lang; toggle: () => void }>({ lang: "es", toggle: () => {} });
export const useLang = () => useContext(LangContext);

export default function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("es");
  useEffect(() => { try { if (localStorage.getItem("lang") === "en") setLang("en"); } catch {} }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Lenis y ScrollTrigger comparten el reloj
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    const raf = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    return () => { gsap.ticker.remove(raf); lenis.destroy(); };
  }, []);
  const toggle = () => setLang((l) => { const n = l === "es" ? "en" : "es"; try { localStorage.setItem("lang", n); } catch {} return n; });
  return (
    <LangContext.Provider value={{ lang, toggle }}>
      <MotionConfig reducedMotion="user"><Glass />{children}<Footer /><Dock /></MotionConfig>
    </LangContext.Provider>
  );
}
