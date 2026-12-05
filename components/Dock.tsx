"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { useLang } from "./Providers";
import { ui } from "@/lib/content";

export default function Dock() {
  const { lang, toggle } = useLang();
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const width = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  const [pct, setPct] = useState(0);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => setPct(Math.round(v * 100)));
  useEffect(() => setOpen(false), [pathname]);
  const link = (href: string, label: string, className = "") => {
    const on = pathname === href || pathname.startsWith(href + "/");
    return <Link href={href} className={`${className} ${on ? "on" : ""}`} aria-current={pathname === href ? "page" : undefined}>{label}</Link>;
  };
  return (
    <nav className="dock" aria-label="Principal">
      {open && <div className="dockMenu" id="dock-menu">{link("/sobre-mi", ui.about[lang])}{link("/experiencia", ui.cv[lang])}</div>}
      <div className="dockRow">
        <Link href="/" className="mark" aria-label={ui.home[lang]}>
          <svg viewBox="0 0 4 4" width="44" height="44" shapeRendering="crispEdges" aria-hidden><path fill="#050407" d="M0 0h4v4H0z" /><path fill="#ff3d9a" d="M1 1h1v1H1z" /><path fill="#8b5cf6" d="M2 1h1v1H2z" /><path fill="#ffb48a" d="M1 2h2v1H1z" /></svg>
        </Link>
        {link("/proyectos", ui.work[lang])}
        {link("/sobre-mi", ui.about[lang], "wide")}
        {link("/experiencia", ui.cv[lang], "wide")}
        {link("/contacto", ui.contact[lang])}
        <button className="menuBtn" aria-expanded={open} aria-controls="dock-menu" onClick={() => setOpen(!open)}>{ui.menu[lang]}</button>
        <button onClick={toggle} aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}>{lang === "es" ? "EN" : "ES"}</button>
      </div>
      <div className="meter" aria-hidden><span><motion.i style={{ scaleX: width }} /></span><b>{pct}%</b></div>
    </nav>
  );
}
