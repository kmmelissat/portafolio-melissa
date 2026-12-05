"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useState } from "react";
import { useLang } from "./Providers";
import { ui, home } from "@/lib/content";

export default function Dock() {
  const { lang, toggle } = useLang();
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const width = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const [pct, setPct] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setPct(Math.round(v * 100)));
  const soon = (label: string, className = "") => <span className={`off ${className}`} aria-disabled title={home.soon[lang]}>{label}</span>;
  return (
    <nav className="dock" aria-label="Principal">
      <div className="dockRow">
        <Link href="/" className="mark" aria-label={ui.home[lang]}>MT</Link>
        <Link href="/#proyectos" className={pathname.startsWith("/proyectos") ? "on" : ""}>{ui.work[lang]}</Link>
        {soon(ui.about[lang], "wide")}
        {soon(ui.cv[lang], "wide")}
        {soon(ui.contact[lang])}
        <button onClick={toggle} aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}>{lang === "es" ? "EN" : "ES"}</button>
      </div>
      <div className="meter" aria-hidden><span><motion.i style={{ scaleX: width }} /></span><b>{pct}%</b></div>
    </nav>
  );
}
